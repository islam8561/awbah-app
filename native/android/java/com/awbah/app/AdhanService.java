package com.awbah.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.database.ContentObserver;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.Settings;

import org.json.JSONObject;

/**
 * Plays the adhan itself, from the app's own recordings and with the voice chosen in the settings.
 *
 * Why not the notification channel: a channel sound belongs to Android, not to us. We cannot stop it,
 * and some phones (MIUI, ColorOS …) stop it as soon as the notification shade is pulled. Here the sound is ours:
 * it keeps playing while the shade is open, and it stops only from the «إيقاف الأذان» button, by
 * removing the notification, with the power button (screen off), with a volume key, or when the recording ends.
 *
 * The sound runs on the alarm stream (USAGE_ALARM): it follows the phone's alarm volume. It does NOT play in
 * silent / vibrate / Do Not Disturb (build 94: «الصامت = بلا صوت»; onStartCommand stops with "silent"), except
 * Fajr under Do Not Disturb when the user keeps «fdnd» on. The readiness card says so (P.silent()).
 *
 * Every start and every stop writes one small line to the settings ("adhanLog"), with the reason it
 * stopped, so a cut adhan can be explained instead of guessed.
 */
public class AdhanService extends Service {
    static final String CH = "awbah-adhan-live";
    static final String A_STOP = "com.awbah.app.ADHAN_STOP";
    static final String A_DELETE = "com.awbah.app.ADHAN_DELETE";
    static final int ID = 7401;
    static MediaPlayer mp;
    static volatile boolean playing = false;
    static long playingAt = 0;    // the prayer time (ms) of the adhan now playing; 0 when nothing plays

    BroadcastReceiver screenOff, volKeys;
    ContentObserver volume;
    Handler handler;
    /** (بعد ١٧٧) «الأذان المختصر»: الملّي ثانية اللي الأذان يقف عندها (قبل أول «أشهد»)، ٠ = كامل. fadeK = خفوت آخر FADE ملّي */
    long cut = 0;
    float fadeK = 1f;
    static final long FADE = 900;
    boolean armed = false;        // the adhan is running: a change of volume now means a key press
    boolean finished = false;     // the stop reason is already written, never overwritten
    long startedAt = 0;           // elapsedRealtime at the start (not the wall clock: it can jump)
    long lastScreenOn = 0;
    boolean screenOffAtStart = false;
    int ignoredScreenOff = 0;
    String file = "", name = "", title = "";
    boolean test = false;
    boolean fajrX = false;        // أذان الفجر (من الجدول، مش من اسم الملف: ممكن يكون ملف المستخدم)
    boolean fb = false;           // الصوت المختار ما اشتغلش، واللي بيتسمع هو الافتراضي
    long myAt = 0;                // وقت الصلاة بتاعة الأذان ده (playingAt بيتصفّر في release)
    int focusTry = 0;             // (بعد ١٨٢) محاولات إعادة طلب الصوت بعد رفض
    int[] volBase = null;
    long startWall = 0;
    long sched = 0;               // when the alarm was meant to fire (test only), to show a late or lost alarm

    /** start the adhan: `file` is a name in public/audio/adhan/ without .mp3 (abdulbasit, fajr-makkah …) */
    static void play(Context c, String file, String name, boolean fajr) {
        // one path for every adhan, with the fallback when the phone refuses a background start
        PrayerCore.startAdhan(c, file, name, "", false, 0, fajr);
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String a = intent == null ? null : intent.getAction();
        if (A_STOP.equals(a)) { stop("button"); return START_NOT_STICKY; }
        if (A_DELETE.equals(a)) { stop("delete"); return START_NOT_STICKY; }
        String f = intent == null ? null : intent.getStringExtra("file");
        name = intent == null ? "" : intent.getStringExtra("name");
        title = intent == null ? "" : intent.getStringExtra("title");
        test = intent != null && intent.getBooleanExtra("test", false);
        sched = intent == null ? 0 : intent.getLongExtra("sched", 0);
        long at = intent == null ? 0 : intent.getLongExtra("at", 0);
        // (بعد ١٧١) الخدمة دي بتتشغّل بـstartForegroundService، وأندرويد بيقفل التطبيق كله لو وقفت قبل startForeground
        // (ActiveServices.bringDownServiceLocked → SERVICE_FOREGROUND_CRASH_MSG)، فكل خروج بدري بيظهر الإشعار الأول وبعدين يقفله.
        if (f == null || f.isEmpty()) { startFg(build()); stop("startfail"); return START_NOT_STICKY; }
        if (at > 0 && !test) {
            // (build 138) one adhan per prayer time, whoever asks first (the page or the alarm) — and that one is
            // always this service: the page no longer plays the adhan itself, it only shows the screen.
            android.content.SharedPreferences sp = getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE);
            if (playing && playingAt > 0) return START_NOT_STICKY;                       // already sounding: never cut it (a test, playingAt 0, gives way)
            if (System.currentTimeMillis() > at + 240000L) { quietExit(); return START_NOT_STICKY; }   // too late to be the adhan
            // (بعد ١٨٢) الأذان ده خلص أو المستخدم أوقفه: طلب متأخر لنفس الصلاة (الصفحة أو منبّه تاني) ما بيعيدوش من الأول
            if (sp.getLong("adhanEnd", 0) == at) { quietExit(); return START_NOT_STICKY; }
            sp.edit().putLong("adhanAt", at).apply();
        }
        SalatService.hush();
        DhikrService.stopNow();   // the adhan has priority over the repeating dhikr
        file = f;
        release();              // a second adhan while one is playing: the old one goes, and so do its watchers
        playingAt = at;         // after release(): it resets the mark
        myAt = test ? 0 : at;
        focusTry = 0;
        finished = false;
        // (بعد ١٧٧) بعد release(): أذان تاني جه والأول شغال ما يغيّرش قصّة الأول قبل ما يتقفل
        cut = intent == null ? 0 : Math.max(0, intent.getLongExtra("cut", 0));
        fadeK = 1f;
        startedAt = SystemClock.elapsedRealtime();
        startWall = System.currentTimeMillis();
        // a call already running: the sound would be muted until the call ends and then come back. The user
        // asked for a call to end the adhan for good, so it does not start at all.
        if (inCall(this)) { startFg(build()); stop("call"); return START_NOT_STICKY; }
        // both watchers go on before the sound: the very first key press counts, and we know
        // whether the screen was already locked before we started
        // silent, vibrate-only or Do Not Disturb: no sound at all, the adhan does not start (the reason goes to the log)
        // (build 98) the Fajr adhan still plays under Do Not Disturb (ringer normal), to wake for it; «إسكات ٣٠ دقيقة» keeps every adhan quiet
        fajrX = intent != null && intent.getBooleanExtra("fajr", false);
        JSONObject cfg = PrayerCore.load(this);
        boolean fajrDnd = fajrX && !test && PrayerCore.dndOnly(this) && (cfg == null || cfg.optBoolean("fdnd", true));
        if (PrayerCore.muted(this) && !test) { startFg(build()); stop("muted"); return START_NOT_STICKY; }
        if (PrayerCore.silentMode(this) && !fajrDnd) { startFg(build()); stop("silent"); return START_NOT_STICKY; }
        // (بعد ١٨٢) الترتيب مهم: خدمة في المقدمة ← طلب الصوت ← التشغيل. قبل كده الطلب كان بيسبق startForeground فأندرويد ١٥+ بيرفضه
        startFg(build());
        watchVolume();
        watchScreen();
        if (!start(file)) { stop("startfail"); return START_NOT_STICKY; }
        armCut();
        writeLog("");            // «بدأ الآن» — replaced with the reason when it stops
        return START_NOT_STICKY;
    }

    /** pressing a volume key stops the adhan, like the power button. The phone does not always hand the
     *  key to the alarm stream: the first press can move the ring or the media stream instead, so all
     *  three are watched, and a light poll covers the presses ColorOS never reports. */
    private void watchVolume() {
        try {
            final AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            volBase = new int[VOL.length];
            for (int i = 0; i < VOL.length; i++) volBase[i] = am.getStreamVolume(VOL[i]);
            armed = true;        // from here on, any change of these three is a key press
            volume = new ContentObserver(new Handler(Looper.getMainLooper())) {
                @Override public void onChange(boolean self) { volumeChanged(); }
            };
            for (String k : new String[]{"volume_alarm", "volume_ring", "volume_music"}) {
                try { getContentResolver().registerContentObserver(Settings.System.getUriFor(k), false, volume); } catch (Exception ignored) { }
            }
            volKeys = new BroadcastReceiver() {
                @Override public void onReceive(Context c, Intent i) { volumeChanged(); }
            };
            IntentFilter f = new IntentFilter();
            f.addAction("android.media.VOLUME_CHANGED_ACTION");
            f.addAction("android.media.STREAM_MUTE_CHANGED_ACTION");
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(volKeys, f, Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(volKeys, f);
            handler = new Handler(Looper.getMainLooper());
            handler.postDelayed(new Runnable() {
                @Override public void run() {
                    if (!armed) return;
                    if (inCall(AdhanService.this)) { stop("call"); return; }
                    if (!PrayerCore.adhanFocusHeld() && focusTry < 20) { focusTry++; PrayerCore.adhanFocus(AdhanService.this, true); }
                    MediaPlayer m = mp;
                    if (m != null) { try { float v = (PrayerCore.adhanDuck ? 0.2f : 1f) * fadeK; m.setVolume(v, v); } catch (Exception ignored) { } }
                    volumeChanged();
                    if (armed && handler != null) handler.postDelayed(this, 300);
                }
            }, 300);
        } catch (Exception ignored) { }
    }

    /** (بعد ١٧٧) الأذان المختصر: بنتابع مكان التشغيل نفسه (getCurrentPosition) مش ساعة، عشان لو التشغيل اتأخر أو الصوت
     *  اتوطّى ثانية لإشعار ما نقصّش بدري. آخر FADE ملّي الصوت بيخفت، وبعدها stop("short") — والسجل بيكتب السبب. */
    private void armCut() {
        if (cut <= 0) return;
        if (handler == null) handler = new Handler(Looper.getMainLooper());
        handler.postDelayed(new Runnable() {
            @Override public void run() {
                MediaPlayer m = mp;
                if (m == null || finished) return;
                long pos;
                try { pos = m.getCurrentPosition(); } catch (Exception e) { return; }
                long left = cut - pos;
                if (left <= 0) { stop("short"); return; }
                if (left < FADE) {
                    fadeK = left / (float) FADE;
                    try { float v = (PrayerCore.adhanDuck ? 0.2f : 1f) * fadeK; m.setVolume(v, v); } catch (Exception ignored) { }
                }
                Handler h = handler;
                if (h != null) h.postDelayed(this, left > FADE + 300 ? Math.min(left - FADE, 2000) : 50);
            }
        }, 200);
    }

    /** (build 138) only the alarm stream: the adhan plays on it, so an alarm-volume key is the user silencing it.
     *  Ring and media volumes move on their own (another app, a headset, Do Not Disturb) and used to cut the adhan. */
    private static final int[] VOL = {AudioManager.STREAM_ALARM};

    /** A phone call ends the adhan for good: the call takes the sound while it lasts, and the adhan must not
     *  come back when the call ends. Only a call changes the audio mode - a notification, a message, or pulling
     *  the shade down does not - so a notification still never stops the adhan. */
    static boolean inCall(Context c) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return false;
            int m = am.getMode();
            // (build 138) a real call only: MODE_RINGTONE also shows up for other things and used to kill the adhan
            return m == AudioManager.MODE_IN_CALL || m == AudioManager.MODE_IN_COMMUNICATION;
        } catch (Exception e) { return false; }
    }

    private void volumeChanged() {
        if (!armed || volBase == null) return;
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            for (int i = 0; i < VOL.length; i++) {
                if (am.getStreamVolume(VOL[i]) != volBase[i]) { stop("volume"); return; }
            }
        } catch (Exception ignored) { }
    }

    /** (build 138) the screen locking never stops the adhan: the phone locks itself after the screen timeout and
     *  that used to cut the adhan in the middle (the log said «قفل الشاشة» after 1:34). The adhan now stops only
     *  from its notification — unless the user turns on «زر قفل الشاشة يوقف الأذان أيضًا» in the settings, and then only a
     *  screen-off that is not the automatic timeout counts. */
    private void watchScreen() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            screenOffAtStart = pm == null || !pm.isInteractive();
            lastScreenOn = SystemClock.elapsedRealtime();
            screenOff = new BroadcastReceiver() {
                @Override public void onReceive(Context c, Intent i) {
                    long now = SystemClock.elapsedRealtime();
                    if (Intent.ACTION_SCREEN_ON.equals(i.getAction())) { lastScreenOn = now; return; }
                    if (!armed) return;
                    // the screen was already locked when we started: the lock is not the user
                    if (screenOffAtStart) { ignoredScreenOff++; return; }
                    boolean powStop;
                    try { JSONObject c0 = PrayerCore.load(AdhanService.this); powStop = c0 != null && c0.optBoolean("powStop", false); }
                    catch (Exception e) { powStop = false; }
                    if (!powStop) { ignoredScreenOff++; return; }        // the screen locking on its own is not the user
                    // the first ten seconds, or a screen that was only just lit: that is the phone, not the user
                    if (now - startedAt < 10000L || now - lastScreenOn < 60000L) { ignoredScreenOff++; return; }
                    stop("screen");
                }
            };
            IntentFilter f = new IntentFilter();
            f.addAction(Intent.ACTION_SCREEN_OFF);
            f.addAction(Intent.ACTION_SCREEN_ON);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(screenOff, f, Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(screenOff, f);
        } catch (Exception ignored) { }
    }

    /** (بعد ١٧٧) الصوت اللي اتختار مش على الجهاز فاشتغل الافتراضي: قصّة الصوت الأصلي مش بتنفع عليه (ممكن تقع جوّه «أشهد»)،
     *  فناخد قصّة الافتراضي نفسه — نفس الأرقام اللي في ADCUT في www/index.html (qatami و fajr-makkah) */
    private void cutFallback(boolean fajr) { if (cut > 0) cut = fajr ? 29000 : 27750; }

    /** الأذان بالصوت المختار. (162 و٢٣ ديسمبر) لو مش على الجهاز (اتختار على جهاز تاني، أو اتمسح، أو اتشال من التطبيق) أو ملفه
     *  موجود وتالف: بصوت التطبيق الافتراضي، وللفجر صوت الفجر — وقبل كده الملف التالف كان بيسكّت الأذان خالص. fb بيتكتب في سطر «آخر أذان» */
    private boolean start(String file) {
        fb = false;
        return open(file) || fallback(file);
    }

    private boolean fallback(String file) {
        boolean fajr = fajrX || file.startsWith("custom/f") || file.startsWith("fajr-");
        String def = fajr ? "fajr-makkah" : "qatami";
        if (fb || def.equals(file)) return false;
        fb = true;
        cutFallback(fajr);
        return open(def);
    }

    private boolean open(String file) {
        MediaPlayer m = null;
        try {
            m = new MediaPlayer();
            m.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)          // alarm stream: follows the alarm volume, plays in silent mode
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            if (file.startsWith("custom/")) {
                // a muezzin the user added from his phone, or downloaded: the copy in the app's own storage
                java.io.File cf = new java.io.File(getFilesDir(), "adhan/" + file.substring(7) + ".mp3");
                if (file.contains("..") || cf.length() == 0) throw new java.io.IOException(file);   // length() صفر لو مش موجود كمان
                m.setDataSource(cf.getAbsolutePath());
            } else {
                try (AssetFileDescriptor f = getAssets().openFd("public/audio/adhan/" + file + ".mp3")) {
                    m.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                }
            }
            m.setOnCompletionListener(x -> { if (x == mp) stop("end"); });
            m.setOnErrorListener((x, w, e) -> {
                // ملف بيفتح وبيقع في أول ثواني: الافتراضي من الأول. بعد كده الأذان وقف في نصّه، وما بيبدأش من جديد
                if (x != mp || finished) return true;
                if (SystemClock.elapsedRealtime() - startedAt < 5000L) {
                    stopSound();
                    if (fallback(file)) { writeLog(""); return true; }
                }
                stop("error");
                return true;
            });
            m.prepare();
            PrayerCore.adhanFocus(this, true);   // a notification's sound lowers the adhan, never stops it. مرفوض؟ الأذان بيشتغل برضه
            m.start();
            mp = m;
            playing = true;
            return true;
        } catch (Exception e) {
            try { if (m != null) m.release(); } catch (Exception ignored) { }
            return false;
        }
    }

    Notification build() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "الأذان (وقت الصلاة)", NotificationManager.IMPORTANCE_HIGH);
                // the sound is played by the app itself, so the channel stays silent: no second voice
                ch.setSound(null, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
                ch.enableVibration(false);
                ch.setShowBadge(false);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                ch.setDescription("إشعار الأذان ومعه زر إيقافه. الصوت يشغّله التطبيق على قناة المنبه، فلا يتأثر بفتح الستارة.");
                m.createNotificationChannel(ch);
            }
        }
        PendingIntent stopIt = PendingIntent.getService(this, 7402,
            new Intent(this, AdhanService.class).setAction(A_STOP),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        // a separate intent for «removing the notification», so the log can tell it apart from the button
        PendingIntent delIt = PendingIntent.getService(this, 7404,
            new Intent(this, AdhanService.class).setAction(A_DELETE),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah)
            .setColor(0xFF0F3D2E)
            .setContentTitle(title == null || title.isEmpty() ? ("حان الآن موعد أذان " + name) : title)
            .setContentText("زر «إيقاف الأذان» يُسكته")
            .setCategory(Notification.CATEGORY_ALARM)
            .setShowWhen(false)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PrayerCore.openApp(this))
            .setDeleteIntent(delIt)                        // removing the notification also stops the adhan
            .addAction(new Notification.Action.Builder(
                Icon.createWithResource(this, android.R.drawable.ic_media_pause), "إيقاف الأذان", stopIt).build());
        return b.build();
    }

    void startFg(Notification n) {
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, n);
        } catch (Exception e) {
            // the service could not become a foreground service: keep playing anyway, it is our own audio.
            // (بعد ١٧١) بس الإشعار لازم يظهر برضه، عشان زرار «إيقاف الأذان» — أندرويد ١٥ بيرفض startForeground لنوع
            // mediaPlayback لو الخدمة اتشغّلت من BOOT_COMPLETED (الموبايل اتفتح في دقايق الأذان).
            // المرجع: AOSP ActiveServices.setServiceForegroundInnerLocked / FGS_BOOT_COMPLETED_RESTRICTIONS
            try { getSystemService(NotificationManager.class).notify(ID, n); } catch (Exception ignored) { }
        }
    }

    /** (بعد ١٧١) خروج من غير ما نلمس الصوت ولا سطر «آخر أذان»: بس الإشعار اللي أندرويد مستنيه، وبعدين يتقفل */
    void quietExit() {
        finished = true;   // وإلا onDestroy هيكتب «النظام أوقفه» من غير وقت بداية ويمسح سطر آخر أذان الحقيقي
        startFg(build());
        try { stopForeground(true); } catch (Exception ignored) { }
        try { getSystemService(NotificationManager.class).cancel(ID); } catch (Exception ignored) { }
        stopSelf();
    }

    /** one small line in the settings: which voice, was it the test, when it started, when and why it stopped */
    private void writeLog(String why) {
        try {
            boolean ended = why != null && !why.isEmpty();
            JSONObject o = new JSONObject();
            o.put("file", file);
            o.put("test", test);
            o.put("start", startWall);
            o.put("end", ended ? System.currentTimeMillis() : 0);
            o.put("dur", ended && startWall > 0 ? Math.max(0, (System.currentTimeMillis() - startWall) / 1000) : 0);
            o.put("why", ended ? why : "");
            o.put("ignored", ignoredScreenOff);
            o.put("locked", screenOffAtStart);
            o.put("sched", sched);
            o.put("focus", PrayerCore.adhanFocusHeld());
            o.put("fb", fb);
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                o.put("exact", am == null || Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms());
            } catch (Exception e) { o.put("exact", true); }
            getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE).edit().putString("adhanLog", o.toString()).apply();
        } catch (Exception ignored) { }
    }

    void stopPlayback() {
        stopSound();
        playing = false;
        playingAt = 0;
    }

    private void stopSound() {
        try { if (mp != null) { mp.stop(); } } catch (Exception ignored) { }
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
    }

    /** stop the adhan now and remember why */
    void stop(String why) {
        // a stop that arrives with no adhan of our own (the button pressed twice) must not erase the last line
        if (!finished) {
            finished = true;
            if (startWall > 0) writeLog(why);
            // خطأ في التشغيل مش «انتهى»: الصفحة لسه ليها تشغّله. والصامت والإسكات ما اتأذّنش أصلًا: الصفحة بتعرض شاشة الأذان من غير صوت
            if (myAt > 0 && !java.util.Arrays.asList("startfail", "error", "silent", "muted").contains(why))
                getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE).edit().putLong("adhanEnd", myAt).apply();
        }
        release();
        try { stopForeground(true); } catch (Exception ignored) { }
        try { getSystemService(NotificationManager.class).cancel(ID); } catch (Exception ignored) { }
        stopSelf();
    }

    /** let go of the sound and of every watcher (safe to call twice) */
    void release() {
        stopPlayback();
        armed = false;
        boolean had = PrayerCore.adhanFocusHeld();
        PrayerCore.adhanFocus(this, false);
        if (had) MediaService.adhanDone(getApplicationContext(), PrayerCore.adhanFocusAt);
        if (handler != null) { try { handler.removeCallbacksAndMessages(null); } catch (Exception ignored) { } }
        handler = null;
        try { if (screenOff != null) unregisterReceiver(screenOff); } catch (Exception ignored) { }
        screenOff = null;
        try { if (volKeys != null) unregisterReceiver(volKeys); } catch (Exception ignored) { }
        volKeys = null;
        try { if (volume != null) getContentResolver().unregisterContentObserver(volume); } catch (Exception ignored) { }
        volume = null;
    }

    @Override public void onDestroy() {
        // the phone destroyed the service without us stopping it: that is the reason, and it is worth knowing
        if (!finished) { finished = true; writeLog("killed"); }
        release();
        super.onDestroy();
    }
}
