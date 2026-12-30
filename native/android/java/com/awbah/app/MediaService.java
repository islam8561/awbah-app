package com.awbah.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;

/** Media-style notification (title, play/pause, stop, lock screen) for the Quran player.
 *  The sound itself stays in the web view; this service only keeps the process alive while
 *  something plays, shows the controls and sends the pressed button back to the page. */
public class MediaService extends Service {
    static final String CH = "awbah_media2";
    static final String CH_OLD = "awbah_media";
    static final String A_PLAY = "com.awbah.app.MEDIA_PLAY", A_PAUSE = "com.awbah.app.MEDIA_PAUSE",
        A_STOP = "com.awbah.app.MEDIA_STOP", A_NEXT = "com.awbah.app.MEDIA_NEXT", A_PREV = "com.awbah.app.MEDIA_PREV";
    static final int ID = 7310;
    static MediaService inst;
    static String title = "", artist = "";
    static boolean playing = false;
    static Bitmap logo;

    MediaSession session;
    boolean started = false, fg = false;

    /** called from the page: new title / state */
    static void push(Context c, String t, String a, boolean p) {
        title = t == null ? "" : t;
        artist = a == null ? "" : a;
        playing = p;
        if (inst != null) { inst.refresh(); return; }
        if (title.isEmpty()) return;
        try {
            Intent i = new Intent(c, MediaService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) { }
    }

    /** (بعد ١٧٨) الأذان خلص: لو التلاوة ما رجعتش لوحدها في ١٥ ثانية، الخدمة تبطّل تبقى أمامية زي أي إيقاف عادي */
    static void adhanDone(Context c, long since) {
        try {
            android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
            // (1.1.1) أندرويد المفروض يرجّع صوت الـWebView لوحده، وعلى هاتف حقيقي ما رجعش (تجربة ١٨٥). فبنسيبله ثانية ونص، وبعدها
            // بنقول للصفحة إن الأذان خلص، وهي بترجّع التلاوة لو هو اللي وقّفها (lsBack). مش جوّه مكالمة، ولا فوق صوت تطبيق تاني
            h.postDelayed(() -> {
                try {
                    if (inst == null || playing || AdhanService.playing || PrayerCore.adhanFocusHeld() || AdhanService.inCall(c)) return;
                    android.media.AudioManager am = (android.media.AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
                    if (am != null && am.isMusicActive()) return;
                    AwbahNativePlugin.emit("adhanEnd", android.os.SystemClock.elapsedRealtime() - since);
                } catch (Exception ignored) { }
            }, 1500L);
            h.postDelayed(() -> {
                MediaService m = inst;
                if (m != null && !playing && !AdhanService.playing) m.refresh();
            }, 15000L);
        } catch (Exception ignored) { }
    }

    /** called from the page: nothing is loaded any more */
    static void halt() {
        title = "";
        playing = false;
        if (inst != null) inst.shutdown();
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        inst = this;
        String a = intent == null ? null : intent.getAction();
        // (بعد ١٧١) push() بيشغّلها بـstartForegroundService؛ لو halt() سبقت، لازم startForeground قبل الوقوف وإلا أندرويد بيقفل التطبيق
        if (a == null && title.isEmpty() && !started) { try { startFg(build()); } catch (Exception ignored) { } shutdown(); return START_NOT_STICKY; }
        if (a == null) { refresh(); return START_NOT_STICKY; }
        if (title.isEmpty()) { shutdown(); return START_NOT_STICKY; }   // stale button after the app was killed
        switch (a) {
            case A_STOP: shutdown(); AwbahNativePlugin.emit("stop"); return START_NOT_STICKY;
            case A_PAUSE: playing = false; refresh(); AwbahNativePlugin.emit("pause"); break;
            case A_PLAY: AwbahNativePlugin.emit("play"); refresh(); break;
            case A_NEXT: AwbahNativePlugin.emit("next"); break;
            case A_PREV: AwbahNativePlugin.emit("prev"); break;
            default: refresh();
        }
        return START_NOT_STICKY;
    }

    void ensureSession() {
        if (session != null) return;
        session = new MediaSession(this, "awbah");
        try { session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS); } catch (Exception ignored) { }
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { AwbahNativePlugin.emit("play"); }
            @Override public void onPause() { playing = false; refresh(); AwbahNativePlugin.emit("pause"); }
            @Override public void onStop() { shutdown(); AwbahNativePlugin.emit("stop"); }
            @Override public void onSkipToNext() { AwbahNativePlugin.emit("next"); }
            @Override public void onSkipToPrevious() { AwbahNativePlugin.emit("prev"); }
        });
        session.setActive(true);
    }

    PendingIntent act(String a, int code) {
        Intent i = new Intent(this, MediaService.class).setAction(a);
        return PendingIntent.getService(this, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    Notification build() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = getSystemService(NotificationManager.class);
            if (m.getNotificationChannel(CH) == null) {
                // DEFAULT so the player card and its buttons are not hidden inside «إشعارات صامتة» (MIUI, ColorOS …)
                NotificationChannel ch = new NotificationChannel(CH, "تشغيل القرآن والإذاعات", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setSound(null, null);
                ch.enableVibration(false);
                ch.setShowBadge(false);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                ch.setDescription("أزرار التحكم في الصوت أثناء الاستماع، بلا صوت ولا اهتزاز");
                m.createNotificationChannel(ch);
            }
            if (m.getNotificationChannel(CH_OLD) != null) m.deleteNotificationChannel(CH_OLD);
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_awbah)
            .setColor(0xFF0F3D2E)
            .setContentTitle(title)
            .setContentText(artist)
            .setShowWhen(false)
            .setOngoing(playing)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PrayerCore.openApp(this));
        if (logo == null) {
            try {
                Drawable d = getPackageManager().getApplicationIcon(getPackageName());
                int s = 192;
                Bitmap bm = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
                d.setBounds(0, 0, s, s);
                d.draw(new Canvas(bm));
                logo = bm;
            } catch (Exception ignored) { }
        }
        if (logo != null) b.setLargeIcon(logo);
        b.addAction(new Notification.Action.Builder(
            Icon.createWithResource(this, playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play),
            playing ? "إيقاف مؤقت" : "تشغيل", act(playing ? A_PAUSE : A_PLAY, 1)).build());
        b.addAction(new Notification.Action.Builder(
            Icon.createWithResource(this, android.R.drawable.ic_menu_close_clear_cancel), "إيقاف", act(A_STOP, 2)).build());
        Notification.MediaStyle st = new Notification.MediaStyle().setShowActionsInCompactView(0, 1);
        if (session != null) st.setMediaSession(session.getSessionToken());
        b.setStyle(st);
        return b.build();
    }

    void startFg(Notification n) {
        if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(ID, n);
    }

    void refresh() {
        if (title.isEmpty()) { shutdown(); return; }
        try {
            ensureSession();
            session.setMetadata(new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, artist).build());
            long acts = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                | PlaybackState.ACTION_STOP | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS;
            session.setPlaybackState(new PlaybackState.Builder().setActions(acts)
                .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build());
            Notification n = build();
            if (!started) { startFg(n); started = true; fg = true; }
            if (playing) {
                if (!fg) { startFg(n); fg = true; } else getSystemService(NotificationManager.class).notify(ID, n);
            } else {
                // (بعد ١٧٨) الأذان وقّف التلاوة مؤقتًا: الخدمة تفضل أمامية، لأن أندرويد ١٢+ ما بيسمحش بـstartForeground تاني
                // والتطبيق في الخلفية، فالتلاوة ما كانتش هتعرف ترجع. (adhanFocusHeld: الصوت بيتاخد قبل playing بلحظة، والصفحة ممكن تسبق.) بعد الأذان adhanDone بيعيد الحساب.
                if (fg && !AdhanService.playing && !PrayerCore.adhanFocusHeld()) { stopForeground(false); fg = false; }
                getSystemService(NotificationManager.class).notify(ID, n);
            }
        } catch (Exception e) {
            shutdown();
        }
    }

    void shutdown() {
        try { stopForeground(true); } catch (Exception ignored) { }
        try { getSystemService(NotificationManager.class).cancel(ID); } catch (Exception ignored) { }
        try { if (session != null) { session.setActive(false); session.release(); session = null; } } catch (Exception ignored) { }
        inst = null;
        started = false;
        fg = false;
        stopSelf();
    }

    @Override public void onDestroy() {
        if (inst == this) inst = null;
        super.onDestroy();
    }
}
