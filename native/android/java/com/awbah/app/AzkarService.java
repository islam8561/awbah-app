package com.awbah.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import org.json.JSONObject;

/**
 * (build 98) the sound of the morning / evening adhkar reminder, played by the app (a notification channel's sound
 * cannot change once it exists, so it could never rotate or be the user's own file).
 * «أذكار الصباح / المساء» in a recorded voice, then one dhikr in the reader's voice of Hisn al-Muslim, a different
 * one each day — or the user's own file, or the old «رضيت بالله ربًّا», or nothing (vibration only).
 * Quiet in silent / vibrate / Do Not Disturb, during «إسكات ٣٠ دقيقة», and under an adhan.
 * (build 114, Islam 9 Dec) it plays over a video or the app's own audio too (they are lowered meanwhile), on the
 * notification volume like the reminders of other apps, and it stops when its notification is tapped or swiped away.
 * Every run writes one line ("azkLog": when, and why it played or stayed quiet), shown under the reminder's settings.
 *
 * (v128, Islam 10 Dec) ONE notification per reminder: this service's own notification is the reminder itself.
 *  - it plays the sound, and it says «الضغط هنا يفتح أذكار الصباح / المساء»; tapping it opens the adhkar;
 *  - «إيقاف الصوت» silences the recording, and swiping the notification away does the same;
 *  - when the sound ends the notification stays (it is still the reminder) but loses the stop button;
 *  - when the phone is silent the reminder still arrives, without sound.
 *  Before this the app posted a second, silent notification for the same event from the page (natSched), so the user
 *  got two notifications and a sound for one reminder.
 */
public class AzkarService extends Service {
    static final String CH = "awbah-azkar-rem";
    static final int ID = 7414;
    static final String A_STOP = "com.awbah.app.AZKAR_STOP";
    static final String SNOOZE = "com.awbah.app.AZKAR_SNOOZE";
    static final String[] ROT = {"sayyid-istighfar", "hasbiya", "radeetu"};
    MediaPlayer mp;
    AudioFocusRequest focus;
    final Handler h = new Handler(Looper.getMainLooper());
    long at0 = 0, start0 = 0;
    boolean evening = false, test;
    static AzkarService inst;

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) «إسكات ٣٠ دقيقة» والأذكار شغالة: الصوت بيقف والتذكير بيفضل */
    static void hush() { AzkarService s = inst; if (s != null && s.mp != null) { log(s, s.at0, "muted"); s.end(true); } }

    /** the last reminder: { at (its time), t (now), why, nv / nm (notification volume / max) } */
    static void log(Context c, long at, String why) {
        try {
            JSONObject o = new JSONObject();
            o.put("at", at); o.put("t", System.currentTimeMillis()); o.put("why", why);
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                o.put("nv", am.getStreamVolume(AudioManager.STREAM_NOTIFICATION));
                o.put("nm", am.getStreamMaxVolume(AudioManager.STREAM_NOTIFICATION));
            }
            c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE).edit().putString("azkLog", o.toString()).apply();
        } catch (Exception ignored) { }
    }
    static String logText(Context c) {
        try { return c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE).getString("azkLog", ""); }
        catch (Exception e) { return ""; }
    }

    // Works both during playback and after the foreground service has detached.
    static void snooze(Context c, Intent action) {
        android.content.SharedPreferences sp = c.getSharedPreferences(PrayerCore.PREFS, MODE_PRIVATE);
        long at = action.getLongExtra("at", 0);
        String k = action.getStringExtra("k");
        if (at <= 0 || sp.getLong("azShown", 0) != at || !("s".equals(k) || "m".equals(k))) return;
        JSONObject d = PrayerCore.load(c);
        long now = System.currentTimeMillis();
        sp.edit().remove("azShown").apply();
        if (inst != null && inst.at0 == at) inst.end(false);
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null) nm.cancel(ID);
        if (!PrayerCore.azEnabled(d, k)) return;
        sp.edit().putLong("azLater", now + 30 * 60000L).putString("azLaterKind", k).apply();
        log(c, at, "snooze");
        PrayerCore.scheduleAzkar(c, d, now);
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && A_STOP.equals(intent.getAction())) {
            // «إيقاف الصوت» from the notification, or the notification swiped away: the sound goes and the reminder with it
            if (mp != null) log(this, at0, "stop");
            end(false);
            return START_NOT_STICKY;
        }
        letGo();
        inst = this;
        evening = intent != null && "m".equals(intent.getStringExtra("k"));
        long at = intent == null ? 0 : intent.getLongExtra("at", 0);
        at0 = at;
        test = intent != null && intent.getBooleanExtra("test", false);
        long once = intent == null ? 0 : intent.getLongExtra("once", 0);
        String kind = evening ? "m" : "s";
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(this);
        android.content.SharedPreferences sp = getSharedPreferences(PrayerCore.PREFS, MODE_PRIVATE);
        boolean stale = once != 0 && once != sp.getLong("azLater", 0);
        boolean off = !test && !PrayerCore.azEnabled(d, kind);
        boolean late = at > 0 && now > at + 5 * 60000L;
        long safe = test ? now : PrayerCore.afterPrayer(d, now);
        boolean defer = !off && !late && !stale && safe > now;
        fs = !off && !late && !stale && !defer;
        startFg(true); fs = false;
        if (!stale && once != 0) sp.edit().remove("azLater").remove("azLaterKind").apply();
        // An inexact alarm can arrive inside a prayer even if its scheduled time was safe.
        if (defer) sp.edit().putLong("azLater", safe).putString("azLaterKind", kind).apply();
        try { PrayerCore.scheduleAzkar(this, d, now); } catch (Exception ignored) { }
        if (off || late || stale || defer) {
            if (!stale) log(this, at, off ? "off" : late ? "late" : "prayer");
            end(false);
            return START_NOT_STICKY;
        }
        sp.edit().putLong("azShown", test ? 0 : at).apply();
        JSONObject az = d == null ? null : d.optJSONObject("azk");
        if (az == null) az = new JSONObject();
        String quiet = PrayerCore.silentMode(this) ? "silent" : PrayerCore.muted(this) ? "muted" : AdhanService.playing ? "adhan"
            : AdhanService.inCall(this) ? "call" : null;   // (بعد ١٨٢)
        // the reminder still arrives: only the sound is skipped
        if (quiet != null) { log(this, at, quiet); end(true); return START_NOT_STICKY; }
        // المعاينة بتسمّع اختيار المستخدم قبل ما يحفظه
        String snd = az.optString("snd", "rot"), pick = test ? intent.getStringExtra("snd") : null;
        if (pick != null && !pick.isEmpty()) snd = pick;
        if ("vib".equals(snd)) { log(this, at, "vib"); end(true); return START_NOT_STICKY; }
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            if (am != null && Build.VERSION.SDK_INT >= 26) {
                focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(aa)
                    // (بعد ١٨٢) مكالمة دخلت أو الأذان بدأ أو تطبيق تاني أخد الصوت: الصوت يقف والتذكير يفضل
                    .setOnAudioFocusChangeListener(fc -> {
                        if (fc == AudioManager.AUDIOFOCUS_LOSS || fc == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT)
                            h.post(() -> { if (mp != null) { log(this, at0, AdhanService.playing ? "adhan" : "focus"); end(true); } });
                    }, h).build();
                if (PrayerCore.callHolds(this, am.requestAudioFocus(focus))) { log(this, at, "call"); end(true); return START_NOT_STICKY; }
            }
            mp = new MediaPlayer();
            mp.setAudioAttributes(aa);
            try { mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); } catch (Exception ignored) { }
            String custom = az.optString(evening ? "cm" : "cs", "");
            java.io.File cf = null;
            if ("custom".equals(snd) && custom.startsWith("custom/") && !custom.contains("..")) {
                cf = new java.io.File(getFilesDir(), "adhan/" + custom.substring(7) + ".mp3");
                if (!cf.exists()) cf = null;
            }
            if (cf != null) {
                mp.setDataSource(cf.getAbsolutePath());
            } else {
                String asset;
                if ("radee".equals(snd)) asset = "public/audio/adhkar_rem.mp3";
                else {
                    String which = "sayyid".equals(snd) ? ROT[0] : ROT[(int) (((at > 0 ? at : now) / 86400000L) % ROT.length)];
                    asset = "public/audio/azkar/" + (evening ? "masaa-" : "sabah-") + which + ".mp3";
                }
                AssetFileDescriptor f = getAssets().openFd(asset);
                mp.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                f.close();
            }
            mp.setOnCompletionListener(x -> { log(this, at0, "done"); end(true); });
            mp.setOnErrorListener((x, a, b) -> { log(this, at0, "err"); end(true); return true; });
            mp.prepare();
            mp.start();
            start0 = System.currentTimeMillis();
            log(this, at, "play");
            h.postDelayed(() -> { log(this, at0, "done"); end(true); }, 3 * 60000L);   // a long file of the user's own never plays on and on
        } catch (Exception e) { log(this, at, "err"); end(true); }
        return START_NOT_STICKY;
    }

    /** the reminder's notification: title, the page it opens, and «إيقاف الصوت» while a sound is playing */
    boolean fs = false;   // (162) set for the reminder's first notification only
    Notification build(boolean withStop) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m != null && m.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "تذكير أذكار الصباح والمساء", NotificationManager.IMPORTANCE_HIGH);
                // the sound is the app's own recording (played below), so the channel itself stays silent: one voice, not two
                ch.setSound(null, null);
                ch.enableVibration(true);
                ch.setShowBadge(false);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                ch.setDescription("إشعار واحد لكل تذكير: صوته من التطبيق، والضغط عليه يفتح الأذكار.");
                m.createNotificationChannel(ch);
            }
        }
        String t = evening ? "أذكار المساء" : "أذكار الصباح";
        // An inexact alarm may wake this foreground service inside the quiet window.
        // Satisfy Android's foreground requirement without vibrating or showing actions before rescheduling.
        if (withStop && !fs) {
            return new androidx.core.app.NotificationCompat.Builder(this, CH)
                .setSmallIcon(R.drawable.ic_stat_awbah).setContentTitle(t)
                .setSilent(true).setOnlyAlertOnce(true).build();
        }
        Intent open = new Intent(this, MainActivity.class)
            .putExtra(WidgetUi.GO, evening ? "adhkar-masaa" : "adhkar-sabah")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent openIt = PendingIntent.getActivity(this, 7417, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent st = new Intent(this, AzkarService.class).setAction(A_STOP);
        PendingIntent stopIt = PendingIntent.getService(this, 7415, st, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah).setColor(0xFF0F3D2E)
            .setContentTitle(t)
            .setContentText("الضغط هنا يفتح " + t)
            .setShowWhen(false)
            .setSubText(test ? "معاينة" : null)
            .setAutoCancel(true)
            .setOnlyAlertOnce(!withStop)   // the sound ended: only the button goes, no second vibration or pop-up
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(openIt)      // tapping the reminder opens the adhkar themselves
            .setDeleteIntent(stopIt);      // swiped away: the sound stops too
        // (162) «الذكر في شاشة كاملة»: the same notification carries the full-screen screen (only when it first arrives)
        if (withStop && fs && DhikrActivity.wanted(this, "azk") && DhikrActivity.allowed(this))
            b.setFullScreenIntent(DhikrActivity.intent(this, 7418, t, "حان وقت " + t, evening ? "adhkar-masaa" : "adhkar-sabah", "azk"), true);
        if (withStop) b.addAction(new Notification.Action.Builder(
            Icon.createWithResource(this, android.R.drawable.ic_media_pause), "إيقاف الصوت", stopIt).build());
        if (!test && at0 > 0) {
            Intent later = new Intent(this, PrayerReceiver.class).setAction(SNOOZE)
                .setData(android.net.Uri.parse("awbah://azkar/later/" + at0))
                .putExtra("at", at0).putExtra("k", evening ? "m" : "s");
            PendingIntent pi = PendingIntent.getBroadcast(this, 7419, later,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.addAction(new Notification.Action.Builder(Icon.createWithResource(this,
                android.R.drawable.ic_lock_idle_alarm), "تأجيل ٣٠ دقيقة", pi).build());
        }
        return b.build();
    }

    private void startFg(boolean withStop) {
        Notification n = null;
        try {
            n = build(withStop);
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, n);
        } catch (Exception e) {
            // (بعد ١٧١) لو أندرويد رفض الخدمة الأمامية، التذكير نفسه يظهر برضه (هو الإشعار، وفيه زرار الإيقاف)
            try { if (n != null) getSystemService(NotificationManager.class).notify(ID, n); } catch (Exception ignored) { }
        }
    }

    /** الصوت وتركيزه ومؤقتاته بس، من غير الإشعار: آخر الصوت، أو (٢٣ ديسمبر) طلب تاني والأول لسه شغال فما يبقاش صوتين فوق بعض */
    void letGo() {
        h.removeCallbacksAndMessages(null);
        try { if (mp != null) mp.stop(); } catch (Exception ignored) { }
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null && focus != null && Build.VERSION.SDK_INT >= 26) am.abandonAudioFocusRequest(focus);
        } catch (Exception ignored) { }
        focus = null;
    }

    /**
     * keep = true: the sound is over (or was never played) and the notification stays as the reminder, without the stop button.
     * keep = false: the reminder is over or the user dismissed it, so the notification goes too.
     */
    void end(boolean keep) {
        if (inst == this) inst = null;
        letGo();
        try {
            if (keep) {
                // (مراجعة ٢٢ ديسمبر ٢٠٢٦) DETACH مش false: مع false الإشعار بيفضل مربوط بالخدمة، فأندرويد بيشيله أول ما تتقفل
                // (AOSP ActiveServices.bringDownServiceLocked ← cancelForegroundNotificationLocked). فالتذكير كان بيختفي مع آخر
                // الصوت، وعلى طول لو الموبايل صامت أو «اهتزاز فقط».
                stopForeground(STOP_FOREGROUND_DETACH);      // leave it in the shade; the service itself stops
                NotificationManager m = getSystemService(NotificationManager.class);
                if (m != null) m.notify(ID, build(false));   // the same notification, no stop button any more
            } else {
                stopForeground(true);
                NotificationManager m = getSystemService(NotificationManager.class);
                if (m != null) m.cancel(ID);
            }
        } catch (Exception ignored) { }
        stopSelf();
    }

    @Override public void onDestroy() {
        if (inst == this) inst = null;
        letGo();
        super.onDestroy();
    }
}
