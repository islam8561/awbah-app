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
import android.os.SystemClock;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Data comes from the web app (it already knows the calculation method, location and names):
 * { on: bool (persistent notification), iqn: bool, city: "…",
 *   ev:   [ { n: "الظهر", s: "12:05 م", t: epochMs, iq: minutes }, … ]   next 7 days, sorted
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
                st.title = "إقامة صلاة " + n; st.label = "متبقي على الإقامة";
                return st;
            }
            if (t > now) {
                st.name = n; st.target = t; st.nextChange = t;
                st.title = n + " " + e.optString("s"); st.label = "باقي على أذان " + n;
                return st;
            }
        }
        return st;
    }

    static void refresh(Context c) {
        JSONObject d = load(c);
        long now = System.currentTimeMillis();
        State st = state(d, now);
        try { notifyNext(c, d, st); } catch (Exception ignored) {}
        try { updateWidgets(c, d, st, now); } catch (Exception ignored) {}
        schedule(c, st.nextChange > now ? st.nextChange + 1000 : now + 6 * 3600 * 1000L);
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
                NotificationChannel ch = new NotificationChannel(CH, "الصلاة الجاية (إشعار ثابت)", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null);
                ch.enableVibration(false);
                ch.setShowBadge(false);
                ch.setDescription("إشعار صامت دايمًا ظاهر بالصلاة الجاية والوقت الباقي عليها");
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
            v.setTextViewText(R.id.w_title, "افتح «أوبة» مرة عشان تظهر المواقيت");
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
