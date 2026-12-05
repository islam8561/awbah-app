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
 * Quiet in silent / vibrate / Do Not Disturb, during «إسكات ٣٠ دقيقة», under an adhan, and while the Quran is playing.
 */
public class AzkarService extends Service {
    static final String CH = "awbah-azkar-snd";
    static final int ID = 7414;
    static final String A_STOP = "com.awbah.app.AZKAR_STOP";
    static final String[] ROT = {"sayyid-istighfar", "hasbiya", "radeetu"};
    MediaPlayer mp;
    AudioFocusRequest focus;
    final Handler h = new Handler(Looper.getMainLooper());

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && A_STOP.equals(intent.getAction())) { end(); return START_NOT_STICKY; }
        boolean evening = intent != null && "m".equals(intent.getStringExtra("k"));
        long at = intent == null ? 0 : intent.getLongExtra("at", 0);
        startFg(evening ? "أذكار المساء" : "أذكار الصباح");
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(this);
        // the next reminder is armed first, so the chain never depends on this run
        try { PrayerCore.scheduleAzkar(this, d, now + 60000L); } catch (Exception ignored) { }
        JSONObject az = d == null ? null : d.optJSONObject("azk");
        if (az == null || !az.optBoolean("on", false) || (at > 0 && now > at + 5 * 60000L)) { end(); return START_NOT_STICKY; }
        if (PrayerCore.silentMode(this) || PrayerCore.muted(this) || AdhanService.playing || MediaService.playing) { end(); return START_NOT_STICKY; }
        String snd = az.optString("snd", "rot");
        if ("vib".equals(snd)) { end(); return START_NOT_STICKY; }
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            if (am != null && Build.VERSION.SDK_INT >= 26) {
                focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(aa).build();
                am.requestAudioFocus(focus);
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
            mp.setOnCompletionListener(x -> end());
            mp.setOnErrorListener((x, a, b) -> { end(); return true; });
            mp.prepare();
            mp.start();
            h.postDelayed(this::end, 3 * 60000L);   // a long file of the user's own never plays on and on
        } catch (Exception e) { end(); }
        return START_NOT_STICKY;
    }

    private void startFg(String title) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "صوت تذكير الأذكار", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null); ch.enableVibration(false); ch.setShowBadge(false);
                m.createNotificationChannel(ch);
            }
        }
        Intent s = new Intent(this, AzkarService.class).setAction(A_STOP);
        PendingIntent stop = PendingIntent.getService(this, 7415, s, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah).setColor(0xFF0F3D2E).setContentTitle(title)
            .setContentText("اضغط لإيقاف الصوت").setShowWhen(false).setContentIntent(stop);
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, b.build());
        } catch (Exception ignored) { }
    }

    void end() {
        h.removeCallbacksAndMessages(null);
        try { if (mp != null) mp.stop(); } catch (Exception ignored) { }
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null && focus != null && Build.VERSION.SDK_INT >= 26) am.abandonAudioFocusRequest(focus);
        } catch (Exception ignored) { }
        focus = null;
        try { stopForeground(true); } catch (Exception ignored) { }
        stopSelf();
    }

    @Override public void onDestroy() {
        h.removeCallbacksAndMessages(null);
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
        super.onDestroy();
    }
}
