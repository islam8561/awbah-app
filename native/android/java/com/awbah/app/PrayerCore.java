package com.awbah.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.media.AudioAttributes;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.content.BroadcastReceiver;
import java.util.Locale;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Data comes from the web app (it already knows the calculation method, location and names):
 * { on: bool (persistent notification), iqn: bool, city: "…",
 *   sp: minutes before the adhan to say "بقي على صلاة … عشر دقائق" aloud (0 = off),
 *   ev:   [ { n: "الظهر", s: "12:05 م", t: epochMs, iq: minutes, v: 1 if this prayer's reminders are on }, … ]   sorted
 *   days: [ { d: "2026-11-28", p: [ [name, "5:01 ص", epochMs], … 6 ] }, … ] }
 */
public final class PrayerCore {
    static final String PREFS = "awbah_prayer";
    static final String CH = "awbah-next";
    static final int NOTIF_ID = 7001;
    static final String ACTION = "com.awbah.app.PRAYER_TICK";
    private static final int GOLD = 0xFFE9C46A, CREAM = 0xFFF4EBD4, DIM = 0xB3F4EBD4;

    private PrayerCore() {}

    static void save(Context c, String json) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("data", json).apply();
    }

    static JSONObject load(Context c) {
        try {
            String s = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", null);
            return s == null ? null : new JSONObject(s);
        } catch (Exception e) { return null; }
    }

    /** What to show right now: either "iqama of X in …" or "X at hh:mm, in …". */
    static final class State {
        String title = "", label = "", name = "";
        long target = 0;      // countdown target (epoch ms)
        long nextChange = 0;  // when this state stops being true
        boolean iqama = false;
    }

    static State state(JSONObject d, long now) {
        State st = new State();
        if (d == null) return st;
        JSONArray ev = d.optJSONArray("ev");
        if (ev == null) return st;
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t"), iqEnd = t + e.optLong("iq") * 60000L;
            String n = e.optString("n");
            if (now >= t && now < iqEnd) {
                st.iqama = true; st.name = n; st.target = iqEnd; st.nextChange = iqEnd;
                st.title = "إقامة صلاة " + n; st.label = "متبقٍّ على الإقامة";
                return st;
            }
            if (t > now) {
                st.name = n; st.target = t; st.nextChange = t;
                st.title = n + " " + e.optString("s"); st.label = "بقي على أذان " + n;
                return st;
            }
        }
        return st;
    }

    static void refresh(Context c) { refresh(c, null); }

    /** done: the receiver's async result, finished once any spoken reminder is over (null outside a receiver). */
    static void refresh(Context c, BroadcastReceiver.PendingResult done) {
        JSONObject d = load(c);
        long now = System.currentTimeMillis();
        State st = state(d, now);
        try { notifyNext(c, d, st); } catch (Exception ignored) {}
        try { updateWidgets(c, d, st, now); } catch (Exception ignored) {}
        long next = st.nextChange > now ? st.nextChange + 1000 : now + 6 * 3600 * 1000L;
        long sp = nextSpeak(d, now + 1000);
        if (sp > 0 && sp < next) next = sp;
        schedule(c, next);
        String say = null;
        try { say = dueSpeech(c, d, now); } catch (Exception ignored) {}
        if (say != null) speak(c, say, done);
        else if (done != null) done.finish();
    }

    // ---------- spoken reminder: "بقي على صلاة المغرب عشر دقائق" ----------
    static String minutesWords(int m) {
        switch (m) {
            case 5: return "خمس دقائق";
            case 10: return "عشر دقائق";
            case 15: return "ربع ساعة";
            case 20: return "عشرون دقيقة";
            case 30: return "نصف ساعة";
            default: return m + " دقيقة";
        }
    }

    static String speechFor(String name, int m) {
        return "بقي على صلاة " + name + " " + minutesWords(m);
    }

    /** the next moment (after `from`) a reminder should be spoken, or 0 */
    static long nextSpeak(JSONObject d, long from) {
        if (d == null) return 0;
        int m = d.optInt("sp", 0);
        JSONArray ev = d.optJSONArray("ev");
        if (m <= 0 || ev == null) return 0;
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null || e.optInt("v", 1) == 0) continue;
            long at = e.optLong("t") - m * 60000L;
            if (at >= from) return at;
        }
        return 0;
    }

    /** the sentence to say now, if a reminder is due and was not said yet */
    static String dueSpeech(Context c, JSONObject d, long now) {
        if (d == null) return null;
        int m = d.optInt("sp", 0);
        JSONArray ev = d.optJSONArray("ev");
        if (m <= 0 || ev == null) return null;
        android.content.SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null || e.optInt("v", 1) == 0) continue;
            long t = e.optLong("t"), at = t - m * 60000L;
            if (now >= at - 5000 && now < at + 120000L && p.getLong("spoken", 0) != t) {
                p.edit().putLong("spoken", t).apply();
                return speechFor(e.optString("n"), m);
            }
        }
        return null;
    }

    private static TextToSpeech tts;

    /** says `text` with the phone's own Arabic voice; plays as a notification sound, so it stays quiet when the phone is on silent */
    static void speak(Context c, String text, BroadcastReceiver.PendingResult done) {
        final Context app = c.getApplicationContext();
        final Handler h = new Handler(Looper.getMainLooper());
        final boolean[] over = {false};
        final Runnable finish = () -> {
            if (over[0]) return;
            over[0] = true;
            try { if (tts != null) tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
            if (done != null) try { done.finish(); } catch (Exception ignored) {}
        };
        h.postDelayed(finish, 9000); // a receiver may not stay awake longer than ~10 s
        h.post(() -> {
            try {
                if (tts != null) tts.shutdown();
                tts = new TextToSpeech(app, status -> {
                    if (status != TextToSpeech.SUCCESS || tts == null) { finish.run(); return; }
                    int r = tts.setLanguage(Locale.forLanguageTag("ar"));
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { finish.run(); return; }
                    tts.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) {}
                        @Override public void onDone(String id) { h.post(finish); }
                        @Override public void onError(String id) { h.post(finish); }
                    });
                    tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "awbah-left");
                });
            } catch (Exception e) { finish.run(); }
        });
    }

    static PendingIntent openApp(Context c) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ---------- persistent, silent notification ----------
    static void notifyNext(Context c, JSONObject d, State st) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        boolean on = d != null && d.optBoolean("on", false) && st.target > 0;
        if (!on || !nm.areNotificationsEnabled()) { nm.cancel(NOTIF_ID); return; }
        if (Build.VERSION.SDK_INT >= 33
            && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = c.getSystemService(NotificationManager.class);
            if (m.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "الصلاة القادمة (إشعار ثابت)", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null);
                ch.enableVibration(false);
                ch.setShowBadge(false);
                ch.setDescription("إشعار صامت ظاهر دائمًا بالصلاة القادمة والوقت المتبقي عليها");
                m.createNotificationChannel(ch);
            }
        }
        String city = d.optString("city", "");
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH)
            .setSmallIcon(R.drawable.ic_stat_awbah)
            .setColor(0xFF0F3D2E)
            .setContentTitle(st.title)
            .setContentText(st.label + (city.isEmpty() ? "" : " · " + city))
            .setWhen(st.target)
            .setShowWhen(true)
            .setUsesChronometer(true)
            .setChronometerCountDown(true)
            .setOngoing(true)
            .setSilent(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openApp(c));
        try { nm.notify(NOTIF_ID, b.build()); } catch (SecurityException ignored) {}
    }

    // ---------- home-screen widget ----------
    static final int[] NAME_IDS = {R.id.w_n0, R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4, R.id.w_n5};
    static final int[] TIME_IDS = {R.id.w_t0, R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4, R.id.w_t5};

    static int widgetCount(Context c) {
        try {
            return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, PrayerWidget.class)).length;
        } catch (Exception e) { return 0; }
    }

    static void updateWidgets(Context c, JSONObject d, State st, long now) {
        AppWidgetManager wm = AppWidgetManager.getInstance(c);
        int[] ids = wm.getAppWidgetIds(new ComponentName(c, PrayerWidget.class));
        if (ids == null || ids.length == 0) return;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_prayer);
        v.setOnClickPendingIntent(R.id.w_root, openApp(c));
        if (d == null || st.target == 0) {
            v.setTextViewText(R.id.w_title, "افتح «أوبة» مرة واحدة لتظهر المواقيت");
            v.setTextViewText(R.id.w_label, "");
            v.setViewVisibility(R.id.w_count, android.view.View.GONE);
            wm.updateAppWidget(ids, v);
            return;
        }
        v.setTextViewText(R.id.w_title, st.title);
        v.setTextViewText(R.id.w_label, st.label);
        v.setTextViewText(R.id.w_city, d.optString("city", ""));
        v.setViewVisibility(R.id.w_count, android.view.View.VISIBLE);
        v.setChronometer(R.id.w_count, SystemClock.elapsedRealtime() + (st.target - now), null, true);
        v.setChronometerCountDown(R.id.w_count, true);
        // the day table: today, or tomorrow once today's isha (and its iqama) is over
        JSONArray days = d.optJSONArray("days");
        JSONArray day = null;
        if (days != null) {
            for (int i = 0; i < days.length() && day == null; i++) {
                JSONObject o = days.optJSONObject(i);
                JSONArray p = o == null ? null : o.optJSONArray("p");
                if (p == null || p.length() == 0) continue;
                long isha = p.optJSONArray(p.length() - 1).optLong(2);
                if (isha + 30 * 60000L > now) day = p;
            }
        }
        for (int i = 0; i < NAME_IDS.length; i++) {
            JSONArray r = day == null ? null : day.optJSONArray(i);
            String n = r == null ? "" : r.optString(0), s = r == null ? "" : r.optString(1);
            boolean next = r != null && n.equals(st.name) && Math.abs(r.optLong(2) - st.target) < 3 * 3600 * 1000L;
            v.setTextViewText(NAME_IDS[i], n);
            v.setTextViewText(TIME_IDS[i], s);
            v.setTextColor(NAME_IDS[i], next ? GOLD : DIM);
            v.setTextColor(TIME_IDS[i], next ? GOLD : CREAM);
        }
        wm.updateAppWidget(ids, v);
    }

    // ---------- wake up at the next change ----------
    static void schedule(Context c, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, PrayerReceiver.class).setAction(ACTION);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7002, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            am.set(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }
}
