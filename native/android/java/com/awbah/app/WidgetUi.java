package com.awbah.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The two home-screen widgets.
 * Full (PrayerWidget): clock, city, both dates, the next prayer and its countdown, the six times and four shortcuts
 * (الأذكار / المصحف / الصلاة open that page of the app; السبحة turns this widget into a tasbih).
 * Small (PrayerWidgetSmall): the next prayer and its countdown.
 * Everything is drawn only when something changes (a prayer, the date, a setting, a tap): the clock and the countdown
 * run by themselves (TextClock, Chronometer), so the widgets cost no battery in between.
 *
 * Extra data from the web app (see natPrayerData in index.html):
 *   look: "awbah" | "paper" | "sky" | "rose", theme: the app's colour (THEMES) — the widget takes its colour from them,
 *   wg: { m: "auto" | "light" | "dark" | "rose" | "lilac" | "peach", sc: 1 | 0 (shortcuts) }, fxv: vibration on taps,
 *   days[i].g / days[i].h: the day's Gregorian / Hijri line,
 *   tb: { d: "yyyy-MM-dd", l: [ { id, t, n (today's count in the app), g (goal) }, … ] }
 */
final class WidgetUi {
    private WidgetUi() {}

    static final String P = "awbah_wtb";
    static final String A_OPEN = "com.awbah.app.TB_OPEN", A_TAP = "com.awbah.app.TB_TAP", A_NEXT = "com.awbah.app.TB_NEXT",
        A_UNDO = "com.awbah.app.TB_UNDO", A_BACK = "com.awbah.app.TB_BACK";
    /** the tasbih goes back to the prayer times on its own after an hour without a tap */
    static final long IDLE = 3600 * 1000L;
    static final String GO = "awbah_go";

    // (build 115) the five prayers only (sunrise left out, like the widgets Islam compared with), in large digits
    static final int[] CELL = {R.id.w_c0, R.id.w_c1, R.id.w_c2, R.id.w_c3, R.id.w_c4};
    static final int[] NAME = {R.id.w_n0, R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4};
    static final int[] TIME = {R.id.w_t0, R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4};
    /** each cell's row in a day's "p" list: fajr, (sunrise skipped), dhuhr, asr, maghrib, isha */
    static final int[] ROW = {0, 2, 3, 4, 5};
    static final int[] SC = {R.id.w_s0, R.id.w_s1, R.id.w_s2, R.id.w_s3};
    static final int[] SC_LBL = {R.id.w_sl0, R.id.w_sl1, R.id.w_sl2, R.id.w_sl3};
    static final String[] SC_GO = {"adhkar", "quran", "times", null};

    // the five adhkar of the app's daily goals, used until the app has sent its own list
    static final String[][] TB0 = {{"subhan", "سبحان الله"}, {"hamd", "الحمد لله"}, {"akbar", "الله أكبر"},
        {"istg", "أستغفر الله"}, {"salat", "اللهم صلِّ على محمد"}};

    // ---------- colours: by day (light), after maghrib (dusk), after isha until sunrise (night),
    //            or one of three light themes for women (build 115): rose, lilac, peach ----------
    // (بعد ١٨٣، بلاغ إسلام) اللون بياخده من مظهر التطبيق ولونه: اللي مختارة «وردي ناعم» كان الودجت عندها أخضر بالنهار.
    // «أوبة» زي ما هو: أخضر بالنهار، وبعد المغرب بنفسجي وكحلي بذهبي. وكل كلام في الودجت ≥ ٤٫٥ على أي خلفية هاتف
    // (كان العداد ٢٫٩ في الخوخي و٣٫٧ في الوردي). ColorTest بيقيس الألوان من الرسمة نفسها.
    static final class Pal {
        /** acc: the coloured words (city, countdown); the coloured shapes are cellOn, pill and ring, with accText on them */
        int bg, text, dim, acc, accText, cellOn, cellOff, pill, ring, btn;

        Pal colour(int acc, int accText, int cellOn, int pill, int ring) {
            this.acc = acc; this.accText = accText; this.cellOn = cellOn; this.pill = pill; this.ring = ring;
            return this;
        }
    }

    /** the app's colour: its look first (the rose and paper looks leave out «اللون», like applyUI in the page), then «اللون» */
    static String hue(JSONObject d) {
        String look = d == null ? "" : d.optString("look");
        return "rose".equals(look) ? "rosy" : "paper".equals(look) ? "sand" : d == null ? "" : d.optString("theme");
    }

    static Pal pal(JSONObject d, long now) {
        JSONObject wg = d == null ? null : d.optJSONObject("wg");
        String mode = wg == null ? "" : wg.optString("m");
        if (mode.startsWith("fixed-")) return pal(0, mode.substring(6));
        return pal(phase(d, now), hue(d));
    }

    static Pal pal(int phase, String hue) {
        Pal p = new Pal();
        final int white = 0xFFFFFFFF;
        if (phase == 1 || phase == 2) {
            boolean rose = "rosy".equals(hue) || "rose".equals(hue), plum = rose || "maroon".equals(hue), brown = "sand".equals(hue), dusk = phase == 1;
            p.bg = plum ? (dusk ? R.drawable.wbg_dusk_rose : R.drawable.wbg_night_rose)
                : brown ? (dusk ? R.drawable.wbg_dusk_brown : R.drawable.wbg_night_brown)
                : dusk ? R.drawable.wbg_dusk : R.drawable.wbg_night;
            p.text = white; p.dim = 0xB3FFFFFF; p.cellOff = R.drawable.wcell_dark; p.btn = R.drawable.wbtn_dark;
            return rose ? p.colour(0xFFF2A4BD, 0xFF2A1720, R.drawable.wcellon_pink, R.drawable.wpill_pink, R.drawable.wring_pink)
                : p.colour(0xFFE2BD5B, 0xFF1D1708, R.drawable.wcell_gold, R.drawable.wpill_gold, R.drawable.wring_gold);
        }
        p.bg = R.drawable.wbg_day; p.cellOff = R.drawable.wcell_light; p.btn = R.drawable.wbtn_light;
        if (phase == 3 || (phase == 0 && "rosy".equals(hue))) {
            p.bg = R.drawable.wbg_rose; p.cellOff = R.drawable.wcell_rose; p.btn = R.drawable.wbtn_rose; p.text = 0xFF4A1D2C;
            p.colour(0xFFA53A62, white, R.drawable.wcellon_rose, R.drawable.wpill_rose, R.drawable.wring_rose);
        } else if (phase == 4) {
            p.bg = R.drawable.wbg_lilac; p.cellOff = R.drawable.wcell_lilac; p.btn = R.drawable.wbtn_lilac; p.text = 0xFF2E2146;
            p.colour(0xFF6B40AE, white, R.drawable.wcellon_lilac, R.drawable.wpill_lilac, R.drawable.wring_lilac);
        } else if (phase == 5) {
            p.bg = R.drawable.wbg_peach; p.cellOff = R.drawable.wcell_peach; p.btn = R.drawable.wbtn_peach; p.text = 0xFF4A2B1A;
            p.colour(0xFF9A4519, white, R.drawable.wcellon_peach, R.drawable.wpill_peach, R.drawable.wring_peach);
        } else switch (hue) {
            case "teal": p.text = 0xFF1B2A21; p.colour(0xFF1D6B66, white, R.drawable.wcellon_teal, R.drawable.wpill_teal, R.drawable.wring_teal); break;
            case "blue": p.text = 0xFF1D2330; p.colour(0xFF2F5FB3, white, R.drawable.wcellon_blue, R.drawable.wpill_blue, R.drawable.wring_blue); break;
            case "rose": p.text = 0xFF2D1F24; p.colour(0xFFA3405F, white, R.drawable.wcellon_rose, R.drawable.wpill_rose, R.drawable.wring_rose); break;
            case "sand": p.text = 0xFF3A2A18; p.colour(0xFF7A5326, white, R.drawable.wcellon_brown, R.drawable.wpill_brown, R.drawable.wring_brown); break;
            case "slate": p.text = 0xFF1F2328; p.colour(0xFF4D6677, white, R.drawable.wcellon_slate, R.drawable.wpill_slate, R.drawable.wring_slate); break;
            case "maroon": p.text = 0xFF2E1F1F; p.colour(0xFF9B3A40, white, R.drawable.wcellon_maroon, R.drawable.wpill_maroon, R.drawable.wring_maroon); break;
            default: p.text = 0xFF1B2A21; p.colour(0xFF1B6E47, white, R.drawable.wcell_green, R.drawable.wpill_green, R.drawable.wring_green);
        }
        p.dim = (p.text & 0x00FFFFFF) | 0xBF000000;
        return p;
    }

    static String dayKey(long t) { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(t)); }

    /** today's row of "days" (by calendar date), or null */
    static JSONObject today(JSONObject d, long now) {
        JSONArray days = d == null ? null : d.optJSONArray("days");
        if (days == null) return null;
        String k = dayKey(now);
        for (int i = 0; i < days.length(); i++) {
            JSONObject o = days.optJSONObject(i);
            if (o != null && k.equals(o.optString("d"))) return o;
        }
        return null;
    }

    /** 0 light (sunrise → maghrib), 1 dusk (maghrib → isha), 2 night (isha → sunrise); 3–5 a fixed women's theme */
    static int phase(JSONObject d, long now) {
        JSONObject wg = d == null ? null : d.optJSONObject("wg");
        String m = wg == null ? "auto" : wg.optString("m", "auto");
        if ("light".equals(m)) return 0;
        if ("dark".equals(m)) return 2;
        if ("rose".equals(m)) return 3;
        if ("lilac".equals(m)) return 4;
        if ("peach".equals(m)) return 5;
        JSONObject t = today(d, now);
        JSONArray p = t == null ? null : t.optJSONArray("p");
        if (p == null || p.length() < 6) return 0;
        long sunrise = p.optJSONArray(1).optLong(2), maghrib = p.optJSONArray(4).optLong(2), isha = p.optJSONArray(5).optLong(2);
        if (sunrise <= 0 || maghrib <= 0) return 0;   // الشمس ما بتغربش أو ما بتشرقش (أقصى الشمال): الشكل العادي
        if (now >= sunrise && now < maghrib) return 0;
        if (now >= maghrib && now < isha) return 1;
        return 2;
    }

    /** (٢٣ ديسمبر) الأرقام زي إعداد المستخدم (rx.nar)، زي باقي نصوص الودجت: كانت عربي دايمًا */
    static String num(JSONObject d, long n) {
        JSONObject rx = d == null ? null : d.optJSONObject("rx");
        return PrayerCalc.digits(String.valueOf(n), rx == null || rx.optBoolean("nar", true));
    }

    static int[] ids(Context c, Class<?> k) {
        try {
            int[] r = AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, k));
            return r == null ? new int[0] : r;
        } catch (Exception e) { return new int[0]; }
    }

    static int count(Context c) { return ids(c, PrayerWidget.class).length + ids(c, PrayerWidgetSmall.class).length; }

    /** (بعد ١٨٣) how many of our two widgets the phone itself knows. 0 = «أوبة» is not in its list of widgets at all, so nobody can add one; -1 = it did not answer */
    static int known(Context c) {
        try {
            int n = 0;
            AppWidgetManager wm = AppWidgetManager.getInstance(c);
            for (android.appwidget.AppWidgetProviderInfo i : android.os.Build.VERSION.SDK_INT >= 26 ? wm.getInstalledProvidersForPackage(c.getPackageName(), null) : wm.getInstalledProviders())
                if (i.provider != null && c.getPackageName().equals(i.provider.getPackageName())) n++;
            return n;
        } catch (Throwable e) { return -1; }
    }

    /** (بعد ١٨٣، فيديو بوكو: «أوبة» مش في قائمة «الإضافات») asks the phone to read our widgets again, without a restart. Any change in the state of a
        component makes Android send PACKAGE_CHANGED, and on it the widget service re-reads the app's widgets and tells the home screen to renew its list
        (AppWidgetServiceImpl.onPackageBroadcastReceived). It only moves between DEFAULT and ENABLED, and both are on:
        never DISABLED, because that would remove the widgets the user already has. */
    static void reread(Context c) {
        android.content.pm.PackageManager pm = c.getPackageManager();
        for (Class<?> k : new Class<?>[]{ PrayerWidget.class, PrayerWidgetSmall.class }) {
            try {
                ComponentName n = new ComponentName(c, k);
                pm.setComponentEnabledSetting(n, pm.getComponentEnabledSetting(n) == android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                    ? android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DEFAULT
                    : android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP);
            } catch (Throwable ignored) { }
        }
    }

    // ---------- intents ----------
    /** opens the app on a page: "adhkar" / "quran" / "times", or the home page for "" */
    static PendingIntent open(Context c, String go) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (!go.isEmpty()) i.putExtra(GO, go);
        // a request code for each page keeps the four intents apart (PendingIntent ignores extras when it compares them)
        int rc = "adhkar".equals(go) ? 7422 : "quran".equals(go) ? 7423 : "times".equals(go) ? 7424
            : "widget-colors".equals(go) ? 7467 : 7420;
        return PendingIntent.getActivity(c, rc, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static PendingIntent act(Context c, String action, int id) {
        Intent i = new Intent(c, PrayerReceiver.class).setAction(action)
            .setData(Uri.parse("awbah-widget://tb/" + id + "/" + action))
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        return PendingIntent.getBroadcast(c, 7421, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ---------- drawing ----------
    static void update(Context c, JSONObject d, PrayerCore.State st, long now) {
        update(c, d, st, now, null, null);
    }

    // A newly added widget may not appear in getAppWidgetIds yet. Keep both sources.
    private static int[] includeRequested(int[] known, int[] requested) {
        if (requested == null || requested.length == 0) return known;
        java.util.LinkedHashSet<Integer> ids = new java.util.LinkedHashSet<>();
        for (int id : known) ids.add(id);
        for (int id : requested) if (id > 0) ids.add(id);
        int[] result = new int[ids.size()];
        int index = 0;
        for (int id : ids) result[index++] = id;
        return result;
    }

    static void update(Context c, JSONObject d, PrayerCore.State st, long now,
                       int[] fullIds, int[] smallIds) {
        send(c, d, st, now, includeRequested(ids(c, PrayerWidget.class), fullIds),
            includeRequested(ids(c, PrayerWidgetSmall.class), smallIds));
    }

    // A completed update means Android received RemoteViews. Only the launcher can display them.
    private static boolean send(Context c, JSONObject d, PrayerCore.State st, long now,
                                int[] fullIds, int[] smallIds) {
        AppWidgetManager wm = AppWidgetManager.getInstance(c);
        SharedPreferences sp = c.getSharedPreferences(P, Context.MODE_PRIVATE);
        boolean sent = true;
        for (int id : fullIds) {
            try {
                long last = sp.getLong("m_" + id, 0);
                if (last > 0 && now - last < IDLE) wm.updateAppWidget(id, tasbih(c, d, id, now));
                else {
                    if (last > 0) sp.edit().remove("m_" + id).apply();
                    wm.updateAppWidget(id, full(c, wm, d, st, now, id));
                }
            } catch (Exception failed) { sent = false; }
        }
        if (smallIds.length > 0) {
            try { wm.updateAppWidget(smallIds, small(c, d, st, now)); }
            catch (Exception failed) { sent = false; }
        }
        return sent;
    }

    static String refreshStatus(Context c, int[] fullIds, int[] smallIds) {
        if (fullIds.length + smallIds.length == 0) return "absent";
        JSONObject data = PrayerCore.load(c);
        long now = System.currentTimeMillis();
        PrayerCore.State state = PrayerCore.state(data, now);
        if (!send(c, data, state, now, fullIds, smallIds)) return "failed";
        if (state.target == 0) return "missing";
        if (fullIds.length > 0) {
            SharedPreferences sp = c.getSharedPreferences(P, Context.MODE_PRIVATE);
            for (int id : fullIds) {
                long last = sp.getLong("m_" + id, 0);
                if (last > 0 && now - last < IDLE) return "tasbih";
            }
            JSONArray times = prayerRows(data, now);
            for (int row : ROW) {
                JSONArray entry = times == null ? null : times.optJSONArray(row);
                if (entry == null || entry.optString(1).isEmpty()) return "missing";
            }
        }
        return "sent";
    }

    /** draws the widgets again from the saved data (a tap, a resize, a setting) without the rest of PrayerCore.refresh */
    static void redraw(Context c) { redraw(c, null); }

    static void redraw(Context c, int[] fullIds) {
        JSONObject d = PrayerCore.load(c);
        long now = System.currentTimeMillis();
        update(c, d, PrayerCore.state(d, now), now, fullIds, null);
    }

    static RemoteViews full(Context c, AppWidgetManager wm, JSONObject d, PrayerCore.State st, long now, int id) {
        int h = 0;
        try {
            Bundle o = wm.getAppWidgetOptions(id);
            if (o != null) h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        } catch (Exception ignored) { }
        return full(c, d, st, now, id, h);
    }

    /** the full widget for a given height in dp (0: unknown); split out so the widget can be drawn off the phone too */
    static RemoteViews full(Context c, JSONObject d, PrayerCore.State st, long now, int id, int h) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_prayer);
        Pal p = pal(d, now);
        v.setInt(R.id.w_root, "setBackgroundResource", p.bg);
        v.setOnClickPendingIntent(R.id.w_root, open(c, ""));
        v.setOnClickPendingIntent(R.id.w_palette, open(c, "widget-colors"));
        v.setTextColor(R.id.w_clock, p.text);
        v.setTextColor(R.id.w_city, p.acc);
        v.setTextColor(R.id.w_date, p.dim);
        // the label sits right beside its countdown in one chip (Islam, 9 Dec: they were far apart)
        v.setInt(R.id.w_chip, "setBackgroundResource", p.cellOff);
        v.setTextColor(R.id.w_label, p.text);
        v.setTextColor(R.id.w_count, p.acc);

        // the rows that fit: a short widget drops the shortcuts first, then the five times.
        // What each row needs: Arabic lines are about 1.3× their text size, and the phone's font scale grows them all.
        JSONObject wg = d == null ? null : d.optJSONObject("wg");
        boolean scOn = wg == null || wg.optInt("sc", 1) != 0;
        float fs = 1f;
        try { fs = Math.max(1f, c.getResources().getConfiguration().fontScale); } catch (Exception ignored) { }
        // (build 120) the measure was too careful: on Islam's widget the shortcuts never showed. The times shrink to fit
        // (autosize down to 12sp), so they need less than their full size; and the shortcuts are one line now (icon beside word)
        final float L = 1.3f * fs;
        float base = 16 + 13 * L + 5 + Math.max(17 * L, 15 * L + 6);  // city and dates | clock and the chip
        float cells = 6 + 7 + 13 * L + 12 * L;                        // a name over a time of at least 12sp
        float sc = 6 + 10 + 16 * 1.2f;                                // an icon beside a word, one line, sized in dp so the phone font does not grow it
        boolean showCells = h == 0 || h >= base + cells;
        // Keep every row at full text size. Only reclaim vertical padding on borderline heights.
        float needed = base + cells + sc;
        // The clock and 22dp palette may be taller than the countdown with reduced padding.
        float compactBase = 8 + 13 * L + 5 + Math.max(22, Math.max(17 * L, 15 * L + 2));
        boolean compact = scOn && showCells && h > 0 && h < needed && h >= compactBase + cells + sc;
        boolean showSc = scOn && showCells && (h == 0 || h >= needed || compact);
        float density = c.getResources().getDisplayMetrics().density;
        int side = Math.round(10 * density), edge = Math.round((compact ? 4 : 8) * density);
        int chip = Math.round((compact ? 1 : 3) * density);
        v.setViewPadding(R.id.w_root, side, edge, side, edge);
        v.setViewPadding(R.id.w_chip, side, chip, side, chip);
        v.setViewVisibility(R.id.w_sc, showSc ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.w_cells, showCells ? View.VISIBLE : View.GONE);
        for (int i = 0; i < SC.length; i++) {
            v.setInt(SC[i], "setBackgroundResource", p.cellOff);
            v.setTextColor(SC_LBL[i], p.text);
            v.setOnClickPendingIntent(SC[i], SC_GO[i] == null ? act(c, A_OPEN, id) : open(c, SC_GO[i]));
        }

        JSONObject t = today(d, now);
        String city = d == null ? "" : d.optString("city", "");
        v.setTextViewText(R.id.w_city, city.isEmpty() ? "أوبة" : "📍 " + city);
        String g = t == null ? "" : t.optString("g", ""), hj = t == null ? "" : t.optString("h", "");
        // "|" between the two dates: a middle dot looked like the Arabic zero (٠)
        v.setTextViewText(R.id.w_date, g.isEmpty() ? hj : (hj.isEmpty() ? g : g + "  |  " + hj));

        if (d == null || st.target == 0) {
            v.setTextViewText(R.id.w_label, "افتح «أوبة» مرة واحدة لتظهر المواقيت");
            v.setViewVisibility(R.id.w_count, View.GONE);
            v.setViewVisibility(R.id.w_cells, View.GONE);
            return v;
        }
        // (بناء ١٤٣) الاسم المختصر اللي كتبه المستخدم في الأونبوردنج: «إسلام، أذان الظهر»
        String lbl = st.label;
        if (st.nm != null && !st.nm.isEmpty() && !st.shortLabel.isEmpty()) lbl = st.nm + "، " + st.shortLabel;
        v.setTextViewText(R.id.w_label, lbl);
        v.setViewVisibility(R.id.w_count, View.VISIBLE);
        v.setChronometer(R.id.w_count, SystemClock.elapsedRealtime() + (st.target - now), null, true);
        v.setChronometerCountDown(R.id.w_count, true);

        JSONArray day = prayerRows(d, now);
        for (int i = 0; i < NAME.length; i++) {
            JSONArray r = day == null ? null : day.optJSONArray(ROW[i]);
            String n = r == null ? "" : r.optString(0), s = r == null ? "" : r.optString(1);
            // the big digits without «ص / م»: the order of the day already says which
            s = s.replaceAll("\\s*[صم]\\s*$", "");
            boolean next = r != null && n.equals(st.name) && Math.abs(r.optLong(2) - st.target) < 3 * 3600 * 1000L;
            v.setTextViewText(NAME[i], n);
            v.setTextViewText(TIME[i], s);
            v.setInt(CELL[i], "setBackgroundResource", next ? p.cellOn : p.cellOff);
            v.setTextColor(NAME[i], next ? p.accText : p.dim);
            v.setTextColor(TIME[i], next ? p.accText : p.text);
        }
        return v;
    }

    private static JSONArray prayerRows(JSONObject d, long now) {
        // the day table: today, or tomorrow once today's isha (and its iqama) is over
        JSONArray days = d.optJSONArray("days");
        JSONArray day = null;
        if (days != null) {
            for (int i = 0; i < days.length() && day == null; i++) {
                JSONObject o = days.optJSONObject(i);
                JSONArray pr = o == null ? null : o.optJSONArray("p");
                if (pr == null || pr.length() == 0) continue;
                long end = 0;   // آخر وقت محسوب في اليوم: العشاء، أو العصر لو المغرب والعشاء ما اتحسبوش (أقصى الشمال)
                for (int k = 0; k < pr.length(); k++) { JSONArray r = pr.optJSONArray(k); if (r != null) end = Math.max(end, r.optLong(2)); }
                if (end + 30 * 60000L > now) day = pr;
            }
        }
        return day;
    }

    static RemoteViews small(Context c, JSONObject d, PrayerCore.State st, long now) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_small);
        Pal p = pal(d, now);
        v.setInt(R.id.s_root, "setBackgroundResource", p.bg);
        v.setOnClickPendingIntent(R.id.s_root, open(c, "times"));
        v.setTextColor(R.id.s_label, p.dim);
        v.setTextColor(R.id.s_name, p.text);
        v.setTextColor(R.id.s_time, p.dim);
        v.setTextColor(R.id.s_count, p.accText);
        v.setInt(R.id.s_count, "setBackgroundResource", p.pill);
        if (d == null || st.target == 0) {
            v.setTextViewText(R.id.s_label, "");
            v.setTextViewText(R.id.s_name, "أوبة");
            v.setTextViewText(R.id.s_time, "افتح التطبيق مرة واحدة");
            v.setViewVisibility(R.id.s_count, View.GONE);
            return v;
        }
        v.setTextViewText(R.id.s_label, st.iqama ? "الإقامة" : "الصلاة القادمة");
        v.setTextViewText(R.id.s_name, st.name);
        v.setTextViewText(R.id.s_time, st.when);
        v.setViewVisibility(R.id.s_count, View.VISIBLE);
        v.setChronometer(R.id.s_count, SystemClock.elapsedRealtime() + (st.target - now), null, true);
        v.setChronometerCountDown(R.id.s_count, true);
        return v;
    }

    // ---------- the tasbih ----------
    static final class Dhikr {
        String id, t;
        int base, goal;
    }

    static Dhikr[] list(JSONObject d, long now) {
        JSONObject tb = d == null ? null : d.optJSONObject("tb");
        JSONArray l = tb == null ? null : tb.optJSONArray("l");
        boolean same = tb != null && dayKey(now).equals(tb.optString("d"));
        if (l != null && l.length() > 0) {
            Dhikr[] r = new Dhikr[l.length()];
            for (int i = 0; i < r.length; i++) {
                JSONObject o = l.optJSONObject(i);
                Dhikr x = new Dhikr();
                x.id = o == null ? "" : o.optString("id");
                x.t = o == null ? "" : o.optString("t");
                x.base = same && o != null ? o.optInt("n", 0) : 0;   // the app's count belongs to its own day only
                x.goal = o == null ? 100 : Math.max(1, o.optInt("g", 100));
                r[i] = x;
            }
            return r;
        }
        Dhikr[] r = new Dhikr[TB0.length];
        for (int i = 0; i < r.length; i++) {
            Dhikr x = new Dhikr();
            x.id = TB0[i][0]; x.t = TB0[i][1]; x.base = 0; x.goal = 100;
            r[i] = x;
        }
        return r;
    }

    /** taps not handed to the app yet: { "yyyy-MM-dd": { id: n } } */
    static JSONObject pending(SharedPreferences sp) {
        try { return new JSONObject(sp.getString("pend", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    static int pendingOf(JSONObject pd, String day, String id) {
        JSONObject o = pd.optJSONObject(day);
        return o == null ? 0 : o.optInt(id, 0);
    }

    static RemoteViews tasbih(Context c, JSONObject d, int id, long now) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_tasbih);
        Pal p = pal(d, now);
        SharedPreferences sp = c.getSharedPreferences(P, Context.MODE_PRIVATE);
        Dhikr[] l = list(d, now);
        int sel = Math.floorMod(sp.getInt("sel", 0), l.length);
        JSONObject pd = pending(sp);
        String day = dayKey(now);
        int total = 0;
        for (Dhikr x : l) total += x.base + pendingOf(pd, day, x.id);
        Dhikr x = l[sel];
        int n = x.base + pendingOf(pd, day, x.id);

        v.setInt(R.id.t_root, "setBackgroundResource", p.bg);
        v.setInt(R.id.t_ring, "setBackgroundResource", p.ring);
        v.setTextColor(R.id.t_head, p.dim);
        v.setTextColor(R.id.t_total, p.dim);
        v.setTextColor(R.id.t_text, p.text);
        v.setTextColor(R.id.t_count, p.text);
        v.setTextColor(R.id.t_goal, p.dim);
        v.setTextViewText(R.id.t_total, "مجموع اليوم " + num(d, total));
        v.setTextViewText(R.id.t_text, x.t);
        v.setTextViewText(R.id.t_count, num(d, n));
        v.setTextViewText(R.id.t_goal, n >= x.goal ? "✓ الهدف " + num(d, x.goal) : "من " + num(d, x.goal));
        int[] btn = {R.id.t_back, R.id.t_next, R.id.t_undo};
        for (int b : btn) {
            v.setInt(b, "setBackgroundResource", p.btn);
            v.setTextColor(b, p.text);
        }
        v.setOnClickPendingIntent(R.id.t_tap, act(c, A_TAP, id));
        v.setOnClickPendingIntent(R.id.t_back, act(c, A_BACK, id));
        v.setOnClickPendingIntent(R.id.t_next, act(c, A_NEXT, id));
        v.setOnClickPendingIntent(R.id.t_undo, act(c, A_UNDO, id));
        // a short widget keeps the count and the buttons, and drops the header line
        int h = 0;
        try {
            Bundle o = AppWidgetManager.getInstance(c).getAppWidgetOptions(id);
            if (o != null) h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        } catch (Exception ignored) { }
        v.setViewVisibility(R.id.t_headrow, h == 0 || h >= 150 ? View.VISIBLE : View.GONE);
        return v;
    }

    /** a button of the widget (from PrayerReceiver) */
    static void onAction(Context c, Intent i) {
        String a = i.getAction();
        int id = i.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
        if (a == null || id == 0) return;
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(c);
        SharedPreferences sp = c.getSharedPreferences(P, Context.MODE_PRIVATE);
        AppWidgetManager wm = AppWidgetManager.getInstance(c);
        if (A_BACK.equals(a)) {
            sp.edit().remove("m_" + id).apply();
            wm.updateAppWidget(id, full(c, wm, d, PrayerCore.state(d, now), now, id));
            return;
        }
        SharedPreferences.Editor e = sp.edit().putLong("m_" + id, now);
        Dhikr[] l = list(d, now);
        int sel = Math.floorMod(sp.getInt("sel", 0), l.length);
        if (A_NEXT.equals(a)) e.putInt("sel", (sel + 1) % l.length);
        boolean fxv = d == null || d.optBoolean("fxv", true);
        if (A_TAP.equals(a) || A_UNDO.equals(a)) {
            synchronized (WidgetUi.class) {
                JSONObject pd = pending(sp);
                String day = dayKey(now);
                Dhikr x = l[sel];
                int mine = pendingOf(pd, day, x.id);
                if (A_TAP.equals(a)) {
                    mine++;
                    int n = x.base + mine;
                    // the goal reached: a longer buzz, and the next dhikr comes up by itself
                    if (n == x.goal) { e.putInt("sel", (sel + 1) % l.length); if (fxv) buzz(c, 70); }
                    else if (fxv) buzz(c, 15);
                } else if (mine > 0) mine--;
                try {
                    JSONObject o = pd.optJSONObject(day);
                    if (o == null) { o = new JSONObject(); pd.put(day, o); }
                    if (mine > 0) o.put(x.id, mine); else o.remove(x.id);
                    if (o.length() == 0) pd.remove(day);
                } catch (Exception ignored) { }
                e.putString("pend", pd.toString());
                e.commit();   // written before the next tap reads it
            }
        } else e.apply();
        wm.updateAppWidget(id, tasbih(c, d, id, now));
    }

    static void buzz(Context c, long ms) {
        try {
            Vibrator vb = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            if (vb == null || !vb.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 26) vb.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
            else vb.vibrate(ms);
        } catch (Exception ignored) { }
    }

    /** the app takes the widget's taps into its own daily counts; returns { day: { id: n } } and clears them */
    static JSONObject take(Context c) {
        SharedPreferences sp = c.getSharedPreferences(P, Context.MODE_PRIVATE);
        synchronized (WidgetUi.class) {
            JSONObject pd = pending(sp);
            if (pd.length() > 0) sp.edit().remove("pend").commit();
            return pd;
        }
    }

    /** a widget was removed: forget its tasbih state */
    static void forget(Context c, int[] ids) {
        SharedPreferences.Editor e = c.getSharedPreferences(P, Context.MODE_PRIVATE).edit();
        for (int id : ids) e.remove("m_" + id);
        e.apply();
    }
}
