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
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;

/** One post-prayer reminder. Android may silence a channel tone when the shade opens. */
public class SalatService extends Service {
    static final String STOP = "com.awbah.app.SALAT_STOP";
    private static SalatService active;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private PrayerNotes.Ev event;
    private MediaPlayer player;
    private AudioFocusRequest focus;
    private AudioManager audio;
    private int notificationVolume;
    private int mediaVolume;

    static boolean quiet(Context c) {
        return PrayerCore.muted(c) || PrayerCore.silentMode(c) || AdhanService.playing
            || AdhanService.inCall(c) || IqamaService.inst != null;
    }

    // Respect disabled channels, silent notifications and custom ringtones.
    static boolean start(Context c, PrayerNotes.Ev e) {
        try {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (!nm.areNotificationsEnabled()) return false;
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel channel = nm.getNotificationChannel(e.ch);
                if (channel == null || channel.getImportance() < NotificationManager.IMPORTANCE_DEFAULT) return false;
                Uri sound = channel.getSound();
                if (sound == null || !"android.resource".equals(sound.getScheme())
                        || !c.getPackageName().equals(sound.getAuthority())) return false;
                String name = sound.getLastPathSegment();
                if (!"salat_nabi".equals(name) && !String.valueOf(R.raw.salat_nabi).equals(name)) return false;
            }
            Intent intent = new Intent(c, SalatService.class)
                .putExtra("at", e.at).putExtra("title", e.title).putExtra("body", e.body);
            if (Build.VERSION.SDK_INT >= 26) return c.startForegroundService(intent) != null;
            return c.startService(intent) != null;
        } catch (RuntimeException denied) {
            // An inexact alarm may lack background-start privileges. Keep the ordinary reminder.
            return false;
        }
    }

    static void dismiss(long at) {
        if (active != null && active.event.at == at) active.finish(false);
    }

    static void hush() {
        if (active != null) active.finish(true);
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    private Notification notification(boolean playing) {
        NotificationCompat.Builder builder = PrayerNotes.reminder(this, event)
            .setSilent(true).setOnlyAlertOnce(true)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE);
        if (playing) {
            Intent stop = new Intent(this, PrayerReceiver.class).setAction(STOP)
                .setData(Uri.parse("awbah://salat/stop/" + event.at)).putExtra("at", event.at);
            PendingIntent action = PendingIntent.getBroadcast(this, PrayerNotes.idOf(event), stop,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            builder.setDeleteIntent(action).addAction(android.R.drawable.ic_media_pause, "إيقاف الصوت", action);
        }
        return builder.build();
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) { stopSelf(startId); return START_NOT_STICKY; }
        release();
        event = new PrayerNotes.Ev(intent.getLongExtra("at", 0), "sl",
            intent.getStringExtra("title"), intent.getStringExtra("body"), "awbah-salat", "today");
        active = this;
        try {
            int id = PrayerNotes.idOf(event);
            Notification note = notification(true);
            if (Build.VERSION.SDK_INT >= 29) startForeground(id, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(id, note);
            if (quiet(this) || PrayerCore.foreground || DhikrService.inst != null || AzkarService.inst != null) {
                finish(true);
                return START_NOT_STICKY;
            }
            play();
        } catch (Exception failed) {
            finish(true);
        }
        return START_NOT_STICKY;
    }

    private void play() throws java.io.IOException {
        audio = getSystemService(AudioManager.class);
        notificationVolume = audio.getStreamVolume(AudioManager.STREAM_NOTIFICATION);
        mediaVolume = audio.getStreamVolume(AudioManager.STREAM_MUSIC);
        if (notificationVolume == 0) { finish(true); return; }
        AudioAttributes attrs = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
        MediaPlayer current = new MediaPlayer();
        player = current;
        if (Build.VERSION.SDK_INT >= 26) {
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(attrs).setOnAudioFocusChangeListener(change -> {
                    if (player == current && (change == AudioManager.AUDIOFOCUS_LOSS
                            || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT)) finish(true);
                }, handler).build();
            if (audio.requestAudioFocus(focus) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                finish(true);
                return;
            }
        }
        current.setAudioAttributes(attrs);
        try { current.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); }
        catch (SecurityException ignored) { }
        try (AssetFileDescriptor file = getResources().openRawResourceFd(R.raw.salat_nabi)) {
            current.setDataSource(file.getFileDescriptor(), file.getStartOffset(), file.getLength());
        }
        current.setOnCompletionListener(p -> { if (player == p) finish(true); });
        current.setOnErrorListener((p, what, extra) -> { if (player == p) finish(true); return true; });
        current.prepare();
        current.start();
        handler.postDelayed(this::watchVolume, 200);
    }

    // Volume keys often control media even while a notification is playing.
    private void watchVolume() {
        if (player == null) return;
        if (AdhanService.inCall(this) || audio.getStreamVolume(AudioManager.STREAM_NOTIFICATION) != notificationVolume
                || audio.getStreamVolume(AudioManager.STREAM_MUSIC) != mediaVolume) {
            finish(true);
        } else handler.postDelayed(this::watchVolume, 200);
    }

    private void release() {
        handler.removeCallbacksAndMessages(null);
        if (player != null) { player.release(); player = null; }
        if (Build.VERSION.SDK_INT >= 26 && focus != null) {
            try { audio.abandonAudioFocusRequest(focus); } catch (RuntimeException ignored) { }
            focus = null;
        }
    }

    private void finish(boolean keep) {
        if (active != this) return;
        active = null;
        release();
        try {
            stopForeground(keep ? STOP_FOREGROUND_DETACH : STOP_FOREGROUND_REMOVE);
            NotificationManager nm = getSystemService(NotificationManager.class);
            int id = PrayerNotes.idOf(event);
            if (keep) nm.notify(id, notification(false));
            else nm.cancel(id);
        } catch (RuntimeException ignored) { } // notification permission can change while playing
        stopSelf();
    }

    @Override public void onDestroy() {
        if (active == this) active = null;
        release();
        super.onDestroy();
    }
}
