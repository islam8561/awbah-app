package com.awbah.app;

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
import android.provider.Settings;

/**
 * Plays the adhan itself, from the app's own recordings and with the voice chosen in the settings.
 *
 * Why not the notification channel: a channel sound belongs to Android, not to us. We cannot stop it,
 * and some phones (MIUI, ColorOS …) stop it as soon as the notification shade is pulled. Here the sound is ours:
 * it keeps playing while the shade is open, and it stops only from the «إيقاف الأذان» button, by
 * removing the notification, with the power button (screen off), or when the recording ends.
 *
 * The sound runs on the alarm stream (USAGE_ALARM): it follows the phone's alarm volume and keeps
 * playing in silent mode, like the alarm of any prayer app.
 */
public class AdhanService extends Service {
    static final String CH = "awbah-adhan-live";
    static final String A_STOP = "com.awbah.app.ADHAN_STOP";
    static final int ID = 7401;
    static MediaPlayer mp;
    static boolean playing = false;

    BroadcastReceiver screenOff;
    ContentObserver volume;
    String name = "";
    String title = "";

    /** start the adhan: `file` is a name in public/audio/adhan/ without .mp3 (abdulbasit, fajr-makkah …) */
    static void play(Context c, String file, String name, boolean fajr) {
        Intent i = new Intent(c, AdhanService.class).putExtra("file", file).putExtra("name", name);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception e) {
            // the phone refused to start the service: ring the old notification instead, so the adhan is never lost
            PrayerCore.adhanFallback(c, name, fajr);
        }
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String a = intent == null ? null : intent.getAction();
        if (A_STOP.equals(a)) { stop(); return START_NOT_STICKY; }
        String file = intent == null ? null : intent.getStringExtra("file");
        name = intent == null ? "" : intent.getStringExtra("name");
        title = intent == null ? "" : intent.getStringExtra("title");
        if (file == null || file.isEmpty()) { stop(); return START_NOT_STICKY; }
        if (playing) stopPlayback();
        if (!start(file)) { stopSelf(); return START_NOT_STICKY; }
        startFg(build());
        // the power button (screen off) stops the adhan
        screenOff = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) { stop(); }
        };
        try {
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(screenOff, new IntentFilter(Intent.ACTION_SCREEN_OFF), Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(screenOff, new IntentFilter(Intent.ACTION_SCREEN_OFF));
        } catch (Exception ignored) { }
        watchVolume();
        return START_NOT_STICKY;
    }

    /** pressing a volume key changes the alarm volume: the adhan stops, like the power button */
    private void watchVolume() {
        try {
            final AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            final int vol0 = am.getStreamVolume(AudioManager.STREAM_ALARM);
            volume = new ContentObserver(new Handler(Looper.getMainLooper())) {
                @Override public void onChange(boolean self) {
                    try {
                        if (!playing) return;
                        if (am.getStreamVolume(AudioManager.STREAM_ALARM) != vol0) stop();
                    } catch (Exception ignored) { }
                }
            };
            getContentResolver().registerContentObserver(
                Settings.System.getUriFor("volume_alarm"), false, volume);
        } catch (Exception ignored) { }
    }

    private boolean start(String file) {
        try {
            AssetFileDescriptor f = getAssets().openFd("public/audio/adhan/" + file + ".mp3");
            mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)          // alarm stream: follows the alarm volume, plays in silent mode
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            mp.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            f.close();
            mp.setOnCompletionListener(x -> stop());
            mp.setOnErrorListener((x, w, e) -> { stop(); return true; });
            mp.prepare();
            mp.start();
            playing = true;
            return true;
        } catch (Exception e) {
            stopPlayback();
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
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah)
            .setColor(0xFF0F3D2E)
            .setContentTitle(title == null || title.isEmpty() ? ("حان الآن موعد أذان " + name) : title)
            .setContentText("اضغط «إيقاف الأذان» لإسكاته")
            .setCategory(Notification.CATEGORY_ALARM)
            .setShowWhen(false)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PrayerCore.openApp(this))
            .setDeleteIntent(stopIt)                       // removing the notification also stops the adhan
            .addAction(new Notification.Action.Builder(
                Icon.createWithResource(this, android.R.drawable.ic_media_pause), "إيقاف الأذان", stopIt).build());
        return b.build();
    }

    void startFg(Notification n) {
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, n);
        } catch (Exception e) {
            // the service could not become a foreground service: keep playing anyway, it is our own audio
        }
    }

    void stopPlayback() {
        try { if (mp != null) { mp.stop(); } } catch (Exception ignored) { }
        try { if (mp != null) mp.release(); } catch (Exception ignored) { }
        mp = null;
        playing = false;
    }

    void stop() {
        stopPlayback();
        try { if (screenOff != null) unregisterReceiver(screenOff); } catch (Exception ignored) { }
        screenOff = null;
        try { if (volume != null) getContentResolver().unregisterContentObserver(volume); } catch (Exception ignored) { }
        volume = null;
        try { stopForeground(true); } catch (Exception ignored) { }
        try { getSystemService(NotificationManager.class).cancel(ID); } catch (Exception ignored) { }
        stopSelf();
    }

    @Override public void onDestroy() {
        stopPlayback();
        try { if (screenOff != null) unregisterReceiver(screenOff); } catch (Exception ignored) { }
        screenOff = null;
        try { if (volume != null) getContentResolver().unregisterContentObserver(volume); } catch (Exception ignored) { }
        volume = null;
        super.onDestroy();
    }
}
