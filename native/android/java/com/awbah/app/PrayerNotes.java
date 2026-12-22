package com.awbah.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * (بعد ١٧٧، النقل للموبايل) الإشعارات المرتبطة بمواقيت الصلاة: «قبل الأذان» و«بعده»، الإقامة العادية، الصلاة على النبي،
 * الضحى، الثلث الأخير، الإمساك والإفطار. كانت إشعارات Capacitor من natSched لـ٧ أيام وأول ١٠٠ بس، فكانت بتقف لو التطبيق
 * ما اتفتحش. دلوقتي بتتحسب من نفس المواقيت (days بعد PrayerCalc.extend) بالقواعد rx.nr اللي الصفحة بتبعتها (natNotes).
 *
 * - منبّه واحد للإشعار الجاي (زي الأذان)، ولما يرن بننشر كل اللي جه وقته وبنجدول اللي بعده.
 * - طول ما التطبيق مفتوح ما بننشرش حاجة — زي Capacitor بالظبط (natClear كان بيلغيهم أول ما الصفحة تظهر).
 * - إشعار واحد لكل حدث (قرار ١٢٨): رقم ثابت لكل نوع، فالجديد من نفس النوع بيحل محل القديم.
 * - events() من غير Android خالص، علشان tools/notes-parity.js يقارنها بـnatSched القديمة.
 */
final class PrayerNotes {
    private PrayerNotes() {}

    static final String ACTION = "com.awbah.app.PRAYER_NOTE";
    static final String[] KINDS = {"pre", "post", "iq", "sl", "duha", "third", "imsak", "iftar"};
    static final long DAY = 86400000L;

    static final class Ev {
        long at; String kind, title, body, ch, go;
        Ev(long at, String kind, String title, String body, String ch, String go) {
            this.at = at; this.kind = kind; this.title = title; this.body = body; this.ch = ch; this.go = go;
        }
    }

    /** كل الإشعارات اللي وقتها في [from, to)، بالترتيب */
    static List<Ev> events(JSONObject d, long from, long to, java.util.TimeZone zone) {
        List<Ev> out = new ArrayList<>();
        JSONObject rx = d == null ? null : d.optJSONObject("rx");
        JSONArray nr = rx == null ? null : rx.optJSONArray("nr"), days = d == null ? null : d.optJSONArray("days");
        if (nr == null || days == null || nr.length() == 0) return out;
        boolean ar = rx.optBoolean("nar", true);
        JSONArray iq = rx.optJSONArray("iq"), hm = rx.optJSONArray("m");
        java.util.Calendar c0 = PrayerCalc.parse(rx.optString("c0", ""), zone);
        for (int di = 0; di < days.length(); di++) {
            JSONObject dy = days.optJSONObject(di);
            JSONArray p = dy == null ? null : dy.optJSONArray("p");
            if (p == null || p.length() < 6) continue;
            long[] t6 = new long[6];
            String[] n6 = new String[6];
            for (int k = 0; k < 6; k++) { JSONArray r = p.optJSONArray(k); t6[k] = r == null ? 0 : r.optLong(2); n6[k] = r == null ? "" : r.optString(0, ""); }
            if (t6[5] + 6 * 3600000L < from || t6[0] - 6 * 3600000L > to) continue;   // يوم بعيد: ولا إشعار منه يقع في المدى
            long[] t5 = {t6[0], t6[2], t6[3], t6[4], t6[5]};
            String[] n5 = {n6[0], n6[2], n6[3], n6[4], n6[5]};
            java.util.Calendar day = PrayerCalc.parse(dy.optString("d", ""), zone);
            int ci = c0 == null || day == null ? -1 : PrayerCalc.daysBetween(c0, day);
            boolean ram = ci >= 0 && hm != null && ci < hm.length() && hm.optInt(ci, 0) == 9;
            for (int ri = 0; ri < nr.length(); ri++) {
                JSONObject r = nr.optJSONObject(ri);
                if (r == null) continue;
                String k = r.optString("k", ""), ti = r.optString("ti", ""), b = r.optString("b", ""), ch = r.optString("ch", "awbah-pre"), go = r.optString("go", "");
                if (r.optInt("ram", 0) == 1 && !ram) continue;
                if ("sl".equals(k)) {
                    // slTimes في www/index.html: بعد الصلاة بـm دقيقة، وما يقعش من ١٠ دقايق قبل أذان لحد ١٠ دقايق بعد إقامته (لحد ٣ مرات)
                    JSONArray ps = r.optJSONArray("ps");
                    long M = r.optLong("m", 60) * 60000L;
                    for (int j = 0; j < 5; j++) {
                        if (ps == null || ps.optInt(j, 0) != 1) continue;
                        long x = t5[j] + M;
                        for (int g = 0; g < 3; g++) {
                            boolean moved = false;
                            for (int q = 0; q < 5; q++) {
                                long s0 = t5[q] - 10 * 60000L, s1 = t5[q] + (long) (((iq == null ? 0 : iq.optDouble(q, 0)) + 10) * 60000.0);
                                if (x >= s0 && x < s1) { x = s1 + 5 * 60000L; moved = true; }
                            }
                            if (!moved) break;
                        }
                        add(out, from, to, x, k, ti, b, ch, go, "", zone, ar);
                    }
                } else if ("third".equals(k)) {
                    // qyNight: من مغرب اليوم لفجر اليوم اللي بعده، والثلث الأخير = الفجر − ثلث الليل. ومش لو فيه منبه قيام الليلة دي
                    String q = r.optString("q", "");
                    if (ci >= 0 && ci < q.length() && q.charAt(ci) == '1') continue;
                    JSONObject nx = di + 1 < days.length() ? days.optJSONObject(di + 1) : null;
                    JSONArray np = nx == null ? null : nx.optJSONArray("p");
                    if (np == null || np.optJSONArray(0) == null) continue;
                    long f = np.optJSONArray(0).optLong(2), m = t6[4], n = f - m;
                    add(out, from, to, (long) (f - n / 3.0), k, ti, b, ch, go, "", zone, ar);   // new Date(f - n/3) بيقطع الكسور زي (long)
                } else {
                    JSONArray o = r.optJSONArray("o");
                    if (o == null) continue;
                    for (int j = 0; j < 5; j++) {
                        if (o.isNull(j)) continue;
                        long at = t5[j] + Math.round(o.optDouble(j, 0) * 60000.0);
                        add(out, from, to, at, k, ti, b, ch, go, n5[j], zone, ar);
                    }
                }
            }
        }
        java.util.Collections.sort(out, (a, b) -> Long.compare(a.at, b.at));
        return out;
    }

    private static void add(List<Ev> out, long from, long to, long at, String k, String ti, String b, String ch, String go, String n, java.util.TimeZone zone, boolean ar) {
        if (at < from || at >= to) return;
        String t = PrayerCalc.t12(at, zone, ar);
        out.add(new Ev(at, k, ti.replace("{n}", n).replace("{t}", t), b.replace("{n}", n).replace("{t}", t), ch, go));
    }

    // ---------- Android ----------
    private static PendingIntent pi(Context c) {
        Intent i = new Intent(c, PrayerReceiver.class).setAction(ACTION);
        return PendingIntent.getBroadcast(c, 7015, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static final long LATE = 10 * 60000L;

    /** أول لحظة لسه ما اتنشرش اللي بعدها: بعد آخر إشعار اتنشر (noteLast)، ومش أقدم من ١٠ دقايق */
    private static long from(SharedPreferences sp, long now) {
        long last = sp.getLong("noteLast", 0);
        // أول مرة (تحديث من نسخة كانت إشعاراتها من Capacitor)، أو ساعة الموبايل كانت سابقة واتظبطت: نبدأ من دلوقتي،
        // وإلا كل الإشعارات كانت هتقف لحد ما الوقت الغلط ده ييجي
        if (last <= 0 || last > now + 60000L) { last = now; sp.edit().putLong("noteLast", now).apply(); }
        return Math.max(now - LATE, last + 1);
    }

    /** الصفحة مفتوحة وبتعمل مزامنة: اللي وقته عدّى لحد دلوقتي ظهر جوّه التطبيق (أو الإعداد لسه متغيّر)، فما يتنشرش متأخر */
    static void seen(Context c, long now) {
        SharedPreferences sp = c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE);
        long last = sp.getLong("noteLast", 0);
        if (last < now || last > now + 60000L) sp.edit().putLong("noteLast", now).apply();
    }

    /** منبّه واحد للإشعار الجاي. بيتنادى من PrayerCore.refresh وبعد كل رنّة.
     *  (مراجعة ٢٢ ديسمبر ٢٠٢٦) كان بيدوّر من «دلوقتي + ٥ ثواني»: أي refresh في آخر ٥ ثواني قبل إشعار (صحيان الربع ساعة، أو
     *  فتح التطبيق) كان بيعدّيه ويحط منبّه اللي بعده مكانه، فيضيع. دلوقتي بيبدأ من بعد آخر واحد اتنشر، واللي وقته عدّى ولسه
     *  ما رنّش منبّهه بيرن على طول (AlarmManager بيشغّل المنبّه اللي وقته فات فورًا). */
    static void schedule(Context c, JSONObject d, long now) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent p = pi(c);
        SharedPreferences sp = c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE);
        List<Ev> L = events(d, from(sp, now), now + 15 * DAY, java.util.TimeZone.getDefault());
        if (L.isEmpty()) { am.cancel(p); return; }
        long at = L.get(0).at;
        // نفس نوع منبّه Capacitor اللي كان بيستخدمه للإشعارات دي (setExactAndAllowWhileIdle لو مسموح، وإلا غير دقيق)
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); } catch (Exception ignored) { }
        }
    }

    /** المنبّه رن: كل اللي وقته جه (ومش متأخر أكتر من ١٠ دقايق) يتنشر مرة واحدة، وبعدين اللي بعده يتجدول */
    static void fire(Context c) {
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(c);
        SharedPreferences sp = c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE);
        List<Ev> L = events(d, from(sp, now), now + 30000L, java.util.TimeZone.getDefault());
        long last = sp.getLong("noteLast", 0), mx = last;
        for (Ev e : L) {
            mx = Math.max(mx, e.at);
            if (!PrayerCore.foreground) post(c, e);
        }
        if (mx > last) sp.edit().putLong("noteLast", mx).apply();
        schedule(c, d, now);
    }

    static void post(Context c, Ev e) {
        try {
            int id = 7100;
            for (int i = 0; i < KINDS.length; i++) if (KINDS[i].equals(e.kind)) id = 7101 + i;
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, e.ch)
                .setSmallIcon(R.drawable.ic_stat_awbah)
                .setColor(0xFF0F3D2E)
                .setContentTitle(e.title)
                .setContentText(e.body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(e.body))
                .setAutoCancel(true)
                .setWhen(e.at)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setContentIntent(open(c, e.go, id));
            NotificationManagerCompat.from(c).notify(id, b.build());
        } catch (Exception ignored) { }   // من غير إذن الإشعارات: أندرويد بيرفض بهدوء
    }

    /** الدوسة بتفتح الصفحة المطلوبة (go)، بنفس طريق الودجت: MainActivity.go ← takeGo ← natGo */
    private static PendingIntent open(Context c, String go, int rc) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (go != null && !go.isEmpty()) i.putExtra(WidgetUi.GO, go);
        return PendingIntent.getActivity(c, rc, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
