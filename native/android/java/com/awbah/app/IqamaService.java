package com.awbah.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.drawable.Icon;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

/**
 * (v128, Islam 10 Dec) the iqama: «قد قامت الصلاة، قد قامت الصلاة» in the voice of Mishary al-Afasy, played by the app,
 * and the notification IS the sound: «حان وقت إقامة صلاة …» while the voice plays, and it dismisses itself the moment the
 * voice ends. Before this the iqama was a scheduled notification whose sound belonged to the notification channel: nothing
 * could stop it, and the notification stayed in the shade long after the sound had finished.
 *
 * It is armed by PrayerCore.scheduleIqamaAlarm (one setAlarmClock alarm for the next iqama, re-armed on every refresh).
 * On the notification stream, like the channel sound it replaces, so a silent phone stays silent; the page shows the iqama
 * itself while the app is on screen (PrayerCore.foreground), and an adhan that is still playing wins.
 */
public class IqamaService extends Service {
    static final String CH = "awbah-iqama-live";
    static final int ID = 7418;
    static final String A_STOP = "com.awbah.app.IQAMA_STOP";
    MediaPlayer mp;
    AudioFocusRequest focus;
    final Handler h = new Handler(Looper.getMainLooper());
    String name = "";
    long at = 0;
    static IqamaService inst;

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) «إسكات ٣٠ دقيقة» والإقامة شغالة */
    static void stopNow() { IqamaService s = inst; if (s != null) s.end(); }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && A_STOP.equals(intent.getAction())) { end(); return START_NOT_STICKY; }
        letGo();
        inst = this;
        name = intent == null ? "" : intent.getStringExtra("name");
        at = intent == null ? 0 : intent.getLongExtra("at", 0);
        long now = System.currentTimeMillis();
        // (بعد ١٧١) اتشغّلت بـstartForegroundService: لازم startForeground قبل أي وقوف، وإلا أندرويد بيقفل التطبيق
        if (at > 0 && now > at + 5 * 60000L) { startFg(); end(); return START_NOT_STICKY; }   // too late to be of any use
        startFg();
        // the page is on screen: it shows the iqama itself, so this side stays quiet
        // (المعاينة بتشتغل والتطبيق مفتوح)
        if (PrayerCore.foreground && !intent.getBooleanExtra("test", false)) { end(); return START_NOT_STICKY; }
        // a silent phone, an adhan still playing, «إسكات ٣٠ دقيقة» (بعد ١٧٧، زي AzkarService) or a real call:
        // the notification stays for a few seconds, without a voice
        if (PrayerCore.silentMode(this) || AdhanService.playing || PrayerCore.muted(this) || AdhanService.inCall(this)) {
            h.postDelayed(() -> end(), 12000L); return START_NOT_STICKY;
        }
        try {
            AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            // (بعد ١٧٧) طلب صوت مؤقت يوطّي التلاوة بدل ما يتكلم فوقها، ويرجّعها لوحدها بعد الإقامة (abandon في end).
            // لو مكالمة أو أذان أخد الصوت (LOSS / LOSS_TRANSIENT) الإقامة بتسكت، وما بتتوطّاش هي لما حد يوطّيها.
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null && Build.VERSION.SDK_INT >= 26) {
                focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(aa)
                    .setOnAudioFocusChangeListener(fc -> {
                        if (fc == AudioManager.AUDIOFOCUS_LOSS || fc == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) h.post(() -> end());
                    }, h).build();
                // (بعد ١٨٢) الموبايل بيرنّ أو في مكالمة: الإشعار بس
                if (PrayerCore.callHolds(this, am.requestAudioFocus(focus))) { h.postDelayed(() -> end(), 12000L); return START_NOT_STICKY; }
            }
            mp = new MediaPlayer();
            mp.setAudioAttributes(aa);
            try { mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); } catch (Exception ignored) { }
            AssetFileDescriptor f = getAssets().openFd("public/audio/iqama.mp3");
            mp.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            f.close();
            mp.setOnCompletionListener(x -> end());
            mp.setOnErrorListener((x, w, e) -> { end(); return true; });
            mp.prepare();
            mp.start();
            h.postDelayed(() -> end(), 30000L);   // a stuck player never leaves the notification behind
        } catch (Exception e) { end(); }
        return START_NOT_STICKY;
    }

    private void startFg() {
        Notification n = null;
        try {
            n = build();
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, n);
        } catch (Exception e) {
            // (بعد ١٧١) لو أندرويد رفض الخدمة الأمامية، الإشعار يظهر برضه عشان زرار الإيقاف
            try { if (n != null) getSystemService(NotificationManager.class).notify(ID, n); } catch (Exception ignored) { }
        }
    }

    Notification build() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m != null && m.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "الإقامة («قد قامت الصلاة»)", NotificationManager.IMPORTANCE_HIGH);
                ch.setSound(null, null);          // the voice is the app's own file, so the channel stays silent
                ch.enableVibration(true);
                ch.setShowBadge(false);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                ch.setDescription("إشعار الإقامة ومعه زر إيقاف الصوت. يختفي وحده بعد نهاية الصوت.");
                m.createNotificationChannel(ch);
            }
        }
        Intent st = new Intent(this, IqamaService.class).setAction(A_STOP);
        PendingIntent stopIt = PendingIntent.getService(this, 7419, st, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah).setColor(0xFF0F3D2E)
            .setContentTitle(name == null || name.isEmpty() ? "حان وقت الإقامة" : ("حان وقت إقامة صلاة " + name))
            .setContentText("تراصّوا واعتدلوا")
            .setShowWhen(false)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PrayerCore.openApp(this))
            .setDeleteIntent(stopIt)
            .addAction(new Notification.Action.Builder(
                Icon.createWithResource(this, android.R.drawable.ic_media_pause), "إيقاف الصوت", stopIt).build());
        return b.build();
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

    /** the sound is over (or was never played): the notification goes with it */
    void end() {
        if (inst == this) inst = null;
        letGo();
        try { stopForeground(true); } catch (Exception ignored) { }
        try {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m != null) m.cancel(ID);
        } catch (Exception ignored) { }
        stopSelf();
    }

    @Override public void onDestroy() {
        if (inst == this) inst = null;
        letGo();
        try {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m != null) m.cancel(ID);
        } catch (Exception ignored) { }
        super.onDestroy();
    }
}
