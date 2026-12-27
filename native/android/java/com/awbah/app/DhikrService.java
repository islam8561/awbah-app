package com.awbah.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * «ذكر صوتي متكرر» while the app is closed: one short recorded dhikr, then the service ends.
 * The next one is armed first (PrayerCore.scheduleDhikr), so the chain never depends on this run finishing.
 * It stays silent when the app is on screen (the page plays it then), while the adhan or the Quran is playing,
 * and around an adhan time (the adhan has priority; the dhikr comes back at its next turn).
 */
public class DhikrService extends Service {
    static final String CH = "awbah-dhikr";
    static final String CH_FS = "awbah-dhikr-fs";
    static final int ID = 7406;
    static DhikrService inst;
    MediaPlayer mp;
    AudioFocusRequest focus;
    final Handler h = new Handler(Looper.getMainLooper());

    /** the adhan is about to start: the dhikr goes at once */
    static void stopNow() {
        DhikrService s = inst;
        if (s != null) s.end();
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        letGo();
        inst = this;
        String title = intent == null ? null : intent.getStringExtra("t");
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(this);
        String file = intent == null ? null : intent.getStringExtra("file");
        // معاينة من الإعدادات: دور واحد حالًا، من غير ما يلمس موعد الدور اللي بعده
        boolean test = intent != null && intent.getBooleanExtra("test", false);
        boolean go = !(file == null || file.isEmpty()) && (test
            ? !(AdhanService.playing || AdhanService.inCall(this) || PrayerCore.silentMode(this))
            : PrayerCore.dhikrOn(d) && !skip(d, now));
        // (162) the full-screen screen only for a dhikr that really plays now
        startFg(title == null || title.isEmpty() ? "ذكر" : title, go && DhikrActivity.wanted(this, "dhikr") && DhikrActivity.allowed(this));
        // next turn first
        if (!test) try { PrayerCore.dhikrFired(this, d, now); } catch (Exception ignored) { }
        if (!go) { end(); return START_NOT_STICKY; }
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            if (am != null && Build.VERSION.SDK_INT >= 26) {
                focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(aa)
                    // (بعد ١٨٢) مكالمة أو أذان أو صوت تاني: الذكر يقف
                    .setOnAudioFocusChangeListener(fc -> {
                        if (fc == AudioManager.AUDIOFOCUS_LOSS || fc == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) h.post(this::end);
                    }, h).build();
                if (PrayerCore.callHolds(this, am.requestAudioFocus(focus))) { end(); return START_NOT_STICKY; }
            }
            AssetFileDescriptor f = getAssets().openFd("public/audio/" + file + ".mp3");
            mp = new MediaPlayer();
            mp.setAudioAttributes(aa);
            try { mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); } catch (Exception ignored) { }
            mp.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            f.close();
            mp.setOnCompletionListener(x -> end());
            mp.setOnErrorListener((x, a, b) -> { end(); return true; });
            mp.prepare();
            mp.start();
        } catch (Exception e) { end(); }
        return START_NOT_STICKY;
    }

    private boolean skip(JSONObject d, long now) {
        if (PrayerCore.foreground || AdhanService.playing || MediaService.playing) return true;
        if (PrayerCore.silentMode(this)) return true;   // silent, vibrate or Do Not Disturb: no sound at all (the next turn is already armed)
        if (AdhanService.inCall(this)) return true;     // (بعد ١٨٢) جوّه مكالمة: الدور ده بيفوت واللي بعده متجدول
        if (PrayerCore.muted(this)) return true;        // (build 98) «إسكات ٣٠ دقيقة»
        if (PrayerCore.prayerQuiet(d, now)) return true; // (build 98) from the adhan until after the iqama: the prayer is not interrupted
        JSONArray ev = d == null ? null : d.optJSONArray("ev");
        if (ev != null) for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t > now - 4 * 60000L && t < now + 90000L) return true;   // the adhan is now, or about to start
        }
        return false;
    }

    private void startFg(String title, boolean full) {
        String chId = full ? CH_FS : CH;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "الذكر الصوتي المتكرر", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null); ch.enableVibration(false); ch.setShowBadge(false);
                m.createNotificationChannel(ch);
            }
            // (162) a full-screen screen needs a high-importance channel; it stays silent (the sound is the service's own)
            if (full && m.getNotificationChannel(CH_FS) == null) {
                NotificationChannel ch = new NotificationChannel(CH_FS, "الذكر المتكرر (شاشة كاملة)", NotificationManager.IMPORTANCE_HIGH);
                ch.setSound(null, null); ch.enableVibration(false); ch.setShowBadge(false);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                m.createNotificationChannel(ch);
            }
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, chId) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah).setColor(0xFF0F3D2E).setContentTitle(title)
            .setContentText("ذكر صوتي متكرر").setShowWhen(false).setContentIntent(PrayerCore.openApp(this));
        if (full) b.setFullScreenIntent(DhikrActivity.intent(this, 7419, title, "", "", "dhikr"), true);
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, b.build());
        } catch (Exception ignored) { }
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

    void end() {
        letGo();
        try { stopForeground(true); } catch (Exception ignored) { }
        stopSelf();
    }

    @Override public void onDestroy() {
        if (inst == this) inst = null;
        letGo();
        super.onDestroy();
    }
}
