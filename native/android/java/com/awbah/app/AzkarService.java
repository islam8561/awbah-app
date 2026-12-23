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
 *  - it plays the sound, and it says «اضغط لتقرأ أذكار الصباح / المساء»; tapping it opens the adhkar;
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
    static final String[] ROT = {"sayyid-istighfar", "hasbiya", "radeetu"};
    MediaPlayer mp;
    AudioFocusRequest focus;
    final Handler h = new Handler(Looper.getMainLooper());
    long at0 = 0, start0 = 0;
    boolean evening = false;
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

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && A_STOP.equals(intent.getAction())) {
            // «إيقاف الصوت» from the notification, or the notification swiped away: the sound goes and the reminder with it
            if (mp != null) log(this, at0, "stop");
            end(false);
            return START_NOT_STICKY;
        }
        inst = this;
        evening = intent != null && "m".equals(intent.getStringExtra("k"));
        long at = intent == null ? 0 : intent.getLongExtra("at", 0);
        at0 = at;
        fs = true; startFg(true); fs = false;   // the reminder's own notification, from the first moment, with its stop button
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(this);
        // the next reminder is armed first, so the chain never depends on this run
        try { PrayerCore.scheduleAzkar(this, d, now + 60000L); } catch (Exception ignored) { }
        JSONObject az = d == null ? null : d.optJSONObject("azk");
        boolean test = intent != null && intent.getBooleanExtra("test", false);
        if (test && az == null) az = new JSONObject();   // a test plays the sound even before the first sync, or with the reminder off
        if (!test && (az == null || !az.optBoolean("on", false))) { log(this, at, "off"); end(false); return START_NOT_STICKY; }
        if (at > 0 && now > at + 5 * 60000L) { log(this, at, "late"); end(false); return START_NOT_STICKY; }
        String quiet = PrayerCore.silentMode(this) ? "silent" : PrayerCore.muted(this) ? "muted" : AdhanService.playing ? "adhan"
            : AdhanService.inCall(this) ? "call" : null;   // (بعد ١٨٢)
        // the reminder still arrives: only the sound is skipped
        if (quiet != null) { log(this, at, quiet); end(true); return START_NOT_STICKY; }
        String snd = az.optString("snd", "rot");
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
        Intent open = new Intent(this, MainActivity.class)
            .putExtra(WidgetUi.GO, evening ? "adhkar-masaa" : "adhkar-sabah")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent openIt = PendingIntent.getActivity(this, 7417, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent st = new Intent(this, AzkarService.class).setAction(A_STOP);
        PendingIntent stopIt = PendingIntent.getService(this, 7415, st, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah).setColor(0xFF0F3D2E)
            .setContentTitle(t)
            .setContentText("اضغط لتقرأ " + t)
            .setShowWhen(false)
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

    /**
     * keep = true: the sound is over (or was never played) and the notification stays as the reminder, without the stop button.
     * keep = false: the reminder is over or the user dismissed it, so the notification goes too.
     */
    void end(boolean keep) {
        if (inst == this) inst = null;
        h.removeCallbacksAndMessages(null);
        try { if (mp != null) mp.stop(); } catch (Exception ignored) { }
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null && focus != null && Build.VERSION.SDK_INT >= 26) am.abandonAudioFocusRequest(focus);
        } catch (Exception ignored) { }
        focus = null;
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
        h.removeCallbacksAndMessages(null);
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null && focus != null && Build.VERSION.SDK_INT >= 26) am.abandonAudioFocusRequest(focus);
        } catch (Exception ignored) { }
        focus = null;
        super.onDestroy();
    }
}
