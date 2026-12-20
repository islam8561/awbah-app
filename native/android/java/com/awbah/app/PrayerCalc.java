package com.awbah.app;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * (بعد ١٧٧، المرحلة التانية: الحل الجذري) مواقيت الصلاة محسوبة في الموبايل نفسه، علشان الأذان والإقامة والأذكار والودجت
 * والإشعار الدائم ما يسكتوش لو التطبيق ما اتفتحش أكتر من ١٤ يوم.
 *
 * - الصفحة هي المرجع: ev/days اللي بتبعتهم (١٤ يوم) ما بيتلمسوش. ده بيكمّل **بعد آخر يوم** فيهم بس، من القواعد rx.
 * - المعادلة نقل حرفي لـ PT في www/index.html (سطر بسطر، ونفس الترتيب)، بـ StrictMath (fdlibm، نفس دوال V8)
 *   علشان الأرقام تطلع زي الصفحة بالظبط. أي تغيير هناك لازم يتعمل هنا ويعدّي tools/calc-parity.js (الفرق صفر دقيقة).
 * - النصوص (اليوم والتاريخ الميلادي والهجري) وشهر رمضان جايين جاهزين من الصفحة في جدول لسنة (rx.c0/g/h/m)، فمفيش
 *   تاريخ هجري بيتحسب هنا. بعد الجدول (أكتر من ٤٠٠ يوم من غير فتح) المواقيت بتكمّل، والتاريخ بيبقى فاضي ومفيش +٣٠ رمضان.
 * - مفيش كتابة: الزيادة في الذاكرة بس كل مرة load() تتنادى، فأول ما الصفحة تبعت بيانات جديدة هي اللي بتسري.
 */
final class PrayerCalc {
    private PrayerCalc() {}

    static final String[] P6 = {"fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"};
    static final String[] N6 = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
    static final int[] P5I = {0, 2, 3, 4, 5};   // الخمس جوّه P6
    static final long DAY = 86400000L;
    /** كام يوم قدّام لازم يبقى فيهم مواقيت (زي natPrayerData: النهارده + ١٣) */
    static final int AHEAD = 14;

    // ---------- PT (www/index.html) ----------
    private static final double R = Math.PI / 180;
    private static double sin(double d) { return StrictMath.sin(d * R); }
    private static double cos(double d) { return StrictMath.cos(d * R); }
    private static double tan(double d) { return StrictMath.tan(d * R); }
    private static double asin(double x) { return StrictMath.asin(x) / R; }
    private static double acos(double x) { return StrictMath.acos(x) / R; }
    private static double atan2(double y, double x) { return StrictMath.atan2(y, x) / R; }
    private static double acot(double x) { return StrictMath.atan(1 / x) / R; }
    private static double fix(double a, double b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
    private static boolean fin(double x) { return !Double.isNaN(x) && !Double.isInfinite(x); }

    private static double jd(double y, double m, double d) {
        if (m <= 2) { y--; m += 12; }
        double A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
    }

    /** {dec, eqt} */
    private static double[] sun(double j) {
        double D = j - 2451545, g = fix(357.529 + .98560028 * D, 360), q = fix(280.459 + .98564736 * D, 360),
            L = fix(q + 1.915 * sin(g) + .02 * sin(2 * g), 360), e = 23.439 - .00000036 * D;
        double RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
        return new double[]{asin(sin(e) * sin(L)), q / 15 - RA};
    }

    /** المواقيت الست (epoch ms، أو Long.MIN_VALUE لو مش محسوبة) ليوم y/m(1..12)/d في منطقة الوقت tz.
     *  fa/ia زوايا الفجر والعشاء، ishaMin عشاء بدقايق ثابتة بعد المغرب (٠ = بالزاوية)، asrF ١ أو ٢، adj دقايق لكل واحدة. */
    static long[] times(int y, int m, int d, double lat, double lng, double fa, double ia, double ishaMin, int asrF, double[] adj, TimeZone zone) {
        Calendar noon = Calendar.getInstance(zone);
        noon.clear(); noon.set(y, m - 1, d, 12, 0, 0);
        double tz = zone.getOffset(noon.getTimeInMillis()) / 3600000.0;
        final double J = jd(y, m, d) - lng / (15 * 24);
        double[] t = {5, 6, 12, 13, 18, 18};
        for (int i = 0; i < 2; i++) {
            double[] p = new double[6];
            for (int k = 0; k < 6; k++) p[k] = t[k] / 24;
            t = new double[]{ang(J, lat, fa, p[0], true), ang(J, lat, .833, p[1], true), mid(J, p[2]),
                asr(J, lat, asrF, p[3]), ang(J, lat, .833, p[4], false), ang(J, lat, ia, p[5], false)};
        }
        double night = 24 - (t[4] - t[1]);
        if (ishaMin != 0) t[5] = t[4] + ishaMin / 60;
        if (!fin(t[0]) || t[1] - t[0] > night * fa / 60) t[0] = t[1] - night * fa / 60;
        if (ishaMin == 0 && (!fin(t[5]) || t[5] - t[4] > night * ia / 60)) t[5] = t[4] + night * ia / 60;
        Calendar mn = Calendar.getInstance(zone);
        mn.clear(); mn.set(y, m - 1, d, 0, 0, 0);
        long m0 = mn.getTimeInMillis();
        long[] out = new long[6];
        for (int k = 0; k < 6; k++) {
            double h = t[k] + tz - lng / 15 + (adj == null ? 0 : adj[k]) / 60;
            out[k] = fin(h) ? m0 + Math.round(h * 60) * 60000L : Long.MIN_VALUE;
        }
        return out;
    }

    private static double mid(double J, double t) { return fix(12 - sun(J + t)[1], 24); }

    private static double ang(double J, double lat, double a, double t, boolean ccw) {
        double[] s = sun(J + t);
        double n = mid(J, t), T = acos((-sin(a) - sin(s[0]) * sin(lat)) / (cos(s[0]) * cos(lat))) / 15;
        return n + (ccw ? -T : T);
    }

    private static double asr(double J, double lat, double f, double t) {
        double[] s = sun(J + t);
        return ang(J, lat, -acot(f + tan(Math.abs(lat - s[0]))), t, false);
    }

    // ---------- النصوص (t12 / NUM / pname في www/index.html) ----------
    static String digits(String s, boolean ar) {
        if (!ar) return s;
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            b.append(c >= '0' && c <= '9' ? (char) ('٠' + (c - '0')) : c);
        }
        return b.toString();
    }

    static String t12(long ms, TimeZone zone, boolean ar) {
        Calendar c = Calendar.getInstance(zone);
        c.setTimeInMillis(ms);
        int h = c.get(Calendar.HOUR_OF_DAY), m = c.get(Calendar.MINUTE);
        return digits(((h % 12) == 0 ? 12 : h % 12) + ":" + (m < 10 ? "0" : "") + m, ar) + (h < 12 ? " ص" : " م");
    }

    static String key(Calendar c) {
        int y = c.get(Calendar.YEAR), m = c.get(Calendar.MONTH) + 1, d = c.get(Calendar.DAY_OF_MONTH);
        return y + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
    }

    /** "YYYY-MM-DD" → تقويم محلي على أول اليوم، أو null */
    static Calendar parse(String k, TimeZone zone) {
        try {
            String[] a = k.split("-");
            Calendar c = Calendar.getInstance(zone);
            c.clear(); c.set(Integer.parseInt(a[0]), Integer.parseInt(a[1]) - 1, Integer.parseInt(a[2]), 0, 0, 0);
            return c;
        } catch (Exception e) { return null; }
    }

    /** كام يوم من a لـ b (تواريخ محلية، من غير ما يتأثر بالتوقيت الصيفي) */
    static int daysBetween(Calendar a, Calendar b) {
        long x = Date0(a), y = Date0(b);
        return (int) Math.round((y - x) / (double) DAY);
    }
    private static long Date0(Calendar c) {
        Calendar u = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        u.clear(); u.set(c.get(Calendar.YEAR), c.get(Calendar.MONTH), c.get(Calendar.DAY_OF_MONTH), 0, 0, 0);
        return u.getTimeInMillis();
    }

    // ---------- الزيادة ----------
    /** يكمّل d (في الذاكرة) لحد النهارده + ١٣ يوم لو الصفحة ما بعتتش لحد هناك. أي غلطة = البيانات زي ما هي. */
    static void extend(JSONObject d, long now) { extend(d, now, TimeZone.getDefault()); }

    static void extend(JSONObject d, long now, TimeZone zone) {
        try {
            if (d == null) return;
            JSONObject rx = d.optJSONObject("rx");
            JSONArray days = d.optJSONArray("days"), ev = d.optJSONArray("ev");
            if (rx == null || days == null || ev == null || days.length() == 0) return;
            Calendar today = Calendar.getInstance(zone);
            today.setTimeInMillis(now);
            today = parse(key(today), zone);
            Calendar last = parse(days.optJSONObject(days.length() - 1).optString("d", ""), zone);
            if (today == null || last == null) return;
            int need = AHEAD - 1;                       // آخر يوم لازم يبقى موجود = النهارده + ١٣
            int have = daysBetween(today, last);        // آخر يوم موجود بعد النهارده بكام
            JSONObject az = d.optJSONObject("azk");
            JSONObject raz = rx.optJSONObject("az");
            boolean azOn = az != null && raz != null && raz.optBoolean("on", false);
            if (have >= need && !azNeeds(az, azOn, now)) return;

            double lat = rx.getDouble("lat"), lng = rx.getDouble("lng"), fa = rx.getDouble("fa"), ia = rx.getDouble("ia"), im = rx.optDouble("im", 0);
            int asrF = rx.optInt("asr", 1);
            double[] adj = new double[6];
            JSONArray ja = rx.optJSONArray("adj");
            for (int k = 0; k < 6; k++) adj[k] = ja == null ? 0 : ja.optDouble(k, 0);
            JSONArray v = rx.optJSONArray("v"), vo = rx.optJSONArray("vo"), cut = rx.optJSONArray("cut"), iq = rx.optJSONArray("iq");
            boolean ar = rx.optBoolean("nar", true);
            Calendar c0 = parse(rx.optString("c0", ""), zone);
            JSONArray g = rx.optJSONArray("g"), h = rx.optJSONArray("h"), hm = rx.optJSONArray("m");

            // اللي فات من زمان مالوش لازمة: قبل امبارح يتشال (الصفحة بتبعت من النهارده، فده بيحصل بس لو بقالها كتير ما اتفتحتش)
            long cutOff = now - 2 * DAY;
            if (have < need) {
                JSONArray ev2 = new JSONArray();
                for (int i = 0; i < ev.length(); i++) { JSONObject e = ev.optJSONObject(i); if (e != null && e.optLong("t") >= cutOff) ev2.put(e); }
                JSONArray days2 = new JSONArray();
                Calendar y0 = (Calendar) today.clone(); y0.add(Calendar.DAY_OF_MONTH, -1);
                for (int i = 0; i < days.length(); i++) {
                    JSONObject o = days.optJSONObject(i);
                    Calendar k = o == null ? null : parse(o.optString("d", ""), zone);
                    if (k != null && daysBetween(y0, k) >= 0) days2.put(o);
                }
                int from = Math.max(have + 1, -1);   // من اليوم اللي بعد آخر يوم، أو من امبارح لو كل اللي عندنا قديم
                for (int off = from; off <= need; off++) {
                    Calendar day = (Calendar) today.clone();
                    day.add(Calendar.DAY_OF_MONTH, off);
                    int ci = c0 == null ? -1 : daysBetween(c0, day);
                    boolean inT = ci >= 0 && g != null && ci < g.length();
                    int hmon = inT && hm != null ? hm.optInt(ci, 0) : 0;
                    long[] t = times(day.get(Calendar.YEAR), day.get(Calendar.MONTH) + 1, day.get(Calendar.DAY_OF_MONTH),
                        lat, lng, fa, ia, im != 0 ? im + (hmon == 9 ? 30 : 0) : 0, asrF, adj, zone);
                    boolean fri = day.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY;
                    JSONArray p = new JSONArray();
                    for (int k = 0; k < 6; k++) {
                        if (t[k] == Long.MIN_VALUE) { p = null; break; }
                        String n = k == 2 && fri ? "الجمعة" : N6[k];
                        p.put(new JSONArray().put(n).put(t12(t[k], zone, ar)).put(t[k]));
                    }
                    if (p == null) continue;   // يوم ما اتحسبش (أقصى الشمال): أحسن من وقت غلط
                    JSONObject o = new JSONObject();
                    o.put("d", key(day)); o.put("p", p);
                    o.put("g", inT ? g.optString(ci, "") : ""); o.put("h", inT && h != null ? h.optString(ci, "") : "");
                    o.put("x", 1);
                    days2.put(o);
                    for (int j = 0; j < 5; j++) {
                        int k = P5I[j];
                        JSONObject e = new JSONObject();
                        e.put("n", k == 2 && fri ? "الجمعة" : N6[k]);
                        e.put("k", k == 2 && fri ? "jumua" : P6[k]);
                        e.put("s", t12(t[k], zone, ar));
                        e.put("t", t[k]);
                        e.put("iq", iq == null ? 0 : iq.optDouble(j, 0));
                        e.put("v", v == null ? 1 : v.optInt(j, 1));
                        e.put("vo", vo == null ? "" : vo.optString(j, ""));
                        e.put("cut", cut == null ? 0 : cut.optLong(j, 0));
                        e.put("x", 1);
                        ev2.put(e);
                    }
                }
                d.put("ev", ev2);
                d.put("days", days2);
                days = days2;
            }
            if (azOn) extendAzkar(d, az, raz, days, now, zone);
        } catch (Exception ignored) { }
    }

    /** الأذكار بتيجي من الصفحة لـ٨ أيام بس: لو آخرها قرّب، تتكمّل من مواقيت days (اللي اتكمّلت فوق لو لزم) */
    private static boolean azNeeds(JSONObject az, boolean on, long now) {
        if (!on) return false;
        JSONArray ts = az.optJSONArray("ts");
        long mx = 0;
        if (ts != null) for (int i = 0; i < ts.length(); i++) { JSONObject e = ts.optJSONObject(i); if (e != null) mx = Math.max(mx, e.optLong("t")); }
        return mx < now + (AHEAD - 1) * DAY;
    }

    private static void extendAzkar(JSONObject d, JSONObject az, JSONObject raz, JSONArray days, long now, TimeZone zone) throws Exception {
        JSONArray ts = az.optJSONArray("ts");
        if (ts == null) { ts = new JSONArray(); az.put("ts", ts); }
        long mx = 0;
        for (int i = 0; i < ts.length(); i++) { JSONObject e = ts.optJSONObject(i); if (e != null) mx = Math.max(mx, e.optLong("t")); }
        long o = (long) (raz.optDouble("off", 30) * 60000L);
        boolean s = raz.optBoolean("s", true), m = raz.optBoolean("m", true);
        for (int i = 0; i < days.length(); i++) {
            JSONObject dy = days.optJSONObject(i);
            JSONArray p = dy == null ? null : dy.optJSONArray("p");
            if (p == null || p.length() < 4) continue;
            long fj = p.optJSONArray(0).optLong(2), as = p.optJSONArray(3).optLong(2);
            // أول يوم بعد آخر ذكر من الصفحة بس، بنفس ترتيب azNat (الصباح ثم المساء)
            if (s && fj + o > mx) { ts.put(new JSONObject().put("t", fj + o).put("k", "s").put("x", 1)); }
            if (m && as + o > mx) { ts.put(new JSONObject().put("t", as + o).put("k", "m").put("x", 1)); }
        }
    }
}
