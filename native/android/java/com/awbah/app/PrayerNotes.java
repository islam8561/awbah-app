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
 * (مراجعة ٢٢ ديسمبر ٢٠٢٦) ومعاهم المواعيد الثابتة (rx.fx ← natFixed): منبهات المستخدم، رسالة اليوم، ورد الختمة، الاشتراكات، وتذكير
 * ركن المرأة. كانت لسه على Capacitor، فكانت بتقف بعد أسبوع من غير فتح، أو بعد ١٠٠ إشعار، وبتتلغي كل ما التطبيق يتفتح.
 *
 * - منبّه واحد للإشعار الجاي (زي الأذان)، ولما يرن بننشر كل اللي جه وقته وبنجدول اللي بعده.
 * - طول ما التطبيق مفتوح ما بننشرش حاجة — زي Capacitor بالظبط (natClear كان بيلغيهم أول ما الصفحة تظهر).
 * - إشعار واحد لكل حدث (قرار ١٢٨): رقم ثابت لكل نوع (وفي المواعيد الثابتة لكل منبه)، فالجديد من نفس النوع بيحل محل القديم.
 * - events() من غير Android خالص، علشان tools/notes-parity.js يقارنها بـnatSched القديمة.
 */
final class PrayerNotes {
    private PrayerNotes() {}

    static final String ACTION = "com.awbah.app.PRAYER_NOTE";
    static final String[] KINDS = {"pre", "post", "iq", "sl", "duha", "third", "imsak", "iftar", "sun"};
    static final String FX = "fx";
    static final long DAY = 86400000L;

    static final class Ev {
        long at; String kind, title, body, ch, go, id = "";   // id: اسم الموعد الثابت (al-…، dm، kh-…، sub-…، gh)، وفاضي لإشعارات الصلاة
        Ev(long at, String kind, String title, String body, String ch, String go) {
            this.at = at; this.kind = kind; this.title = title; this.body = body; this.ch = ch; this.go = go;
        }
    }

    /** كل الإشعارات اللي وقتها في [from, to)، بالترتيب */
    static List<Ev> events(JSONObject d, long from, long to, java.util.TimeZone zone) {
        List<Ev> out = new ArrayList<>();
        JSONObject rx = d == null ? null : d.optJSONObject("rx");
        if (rx == null) return out;
        prayer(out, d, rx, from, to, zone);
        fixed(out, rx, from, to, zone);
        java.util.Collections.sort(out, (a, b) -> Long.compare(a.at, b.at));
        return out;
    }

    /** إشعارات الصلاة (rx.nr) */
    private static void prayer(List<Ev> out, JSONObject d, JSONObject rx, long from, long to, java.util.TimeZone zone) {
        JSONArray nr = rx.optJSONArray("nr"), days = d.optJSONArray("days");
        if (nr == null || days == null || nr.length() == 0) return;
        boolean ar = rx.optBoolean("nar", true);
        JSONArray iq = rx.optJSONArray("iq"), hm = rx.optJSONArray("m");
        java.util.Calendar c0 = PrayerCalc.parse(rx.optString("c0", ""), zone);
        for (int di = 0; di < days.length(); di++) {
            JSONObject dy = days.optJSONObject(di);
            JSONArray p = dy == null ? null : dy.optJSONArray("p");
            if (p == null || p.length() < 6) continue;
            long[] t6 = new long[6];
            String[] n6 = new String[6];
            long lo = Long.MAX_VALUE, hi = 0;   // صفر = وقت ما اتحسبش (أقصى الشمال)، فمالوش إشعارات
            for (int k = 0; k < 6; k++) {
                JSONArray r = p.optJSONArray(k);
                t6[k] = r == null ? 0 : r.optLong(2); n6[k] = r == null ? "" : r.optString(0, "");
                if (t6[k] > 0) { lo = Math.min(lo, t6[k]); hi = Math.max(hi, t6[k]); }
            }
            // يوم بعيد: ولا إشعار منه يقع في المدى. (مراجعة ٢٢ ديسمبر ٢٠٢٦) النهاية يوم كامل بعد العشاء، مش ٦ ساعات: «الثلث الأخير» محسوب
            // لحد فجر اليوم اللي بعده، وفي ليالي الشتا الطويلة بييجي بعد العشاء بأكتر من ٦ ساعات فكان بيضيع
            if (hi == 0 || hi + DAY < from || lo - 6 * 3600000L > to) continue;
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
                    long minutes = r.optLong("m", 60);
                    long asrMinutes = r.optLong("mAsr", minutes); // slAsrMin may separate the two voices
                    for (int j = 0; j < 5; j++) {
                        if (ps == null || ps.optInt(j, 0) != 1 || t5[j] <= 0) continue;
                        long x = t5[j] + (j == 2 ? asrMinutes : minutes) * 60000L;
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
                    if (f <= 0 || m <= 0) continue;
                    add(out, from, to, (long) (f - n / 3.0), k, ti, b, ch, go, "", zone, ar);   // new Date(f - n/3) بيقطع الكسور زي (long)
                } else if ("sun".equals(k)) {
                    // الشروق مش من الصلوات الخمس (t5)، فله قاعدة لوحده
                    if (t6[1] > 0) add(out, from, to, t6[1], k, ti, b, ch, go, n6[1], zone, ar);
                } else {
                    JSONArray o = r.optJSONArray("o");
                    if (o == null) continue;
                    for (int j = 0; j < 5; j++) {
                        if (o.isNull(j) || t5[j] <= 0) continue;
                        long at = t5[j] + Math.round(o.optDouble(j, 0) * 60000.0);
                        add(out, from, to, at, k, ti, b, ch, go, n5[j], zone, ar);
                    }
                }
            }
        }
    }

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) المواعيد الثابتة: {id, h, m, ti, b, ch, go} واليوم واحد من دول:
     *  w = أيام الأسبوع (٧ خانات، الأحد أولًا) · q = جدول من c0 (الأيام البيض) · d = يوم بعينه · at = لحظة بعينها. وf = أول يوم.
     *  النص b، أو bl[(bi + رقم اليوم) % الطول] (رسالة اليوم)، أو bp[0] + رقم الورد + bp[1] لحد n (الختمة). الساعة محلية، فلو
     *  المستخدم سافر المنبه بيرن بساعة المكان الجديد. */
    private static void fixed(List<Ev> out, JSONObject rx, long from, long to, java.util.TimeZone zone) {
        JSONArray fx = rx.optJSONArray("fx");
        if (fx == null || fx.length() == 0 || to <= from) return;
        boolean ar = rx.optBoolean("nar", true);
        java.util.Calendar c0 = PrayerCalc.parse(rx.optString("fc0", rx.optString("c0", "")), zone), c = java.util.Calendar.getInstance(zone);
        c.setTimeInMillis(from);
        java.util.Calendar first = PrayerCalc.parse(PrayerCalc.key(c), zone);
        c.setTimeInMillis(to);
        int n = PrayerCalc.daysBetween(first, PrayerCalc.parse(PrayerCalc.key(c), zone));
        if (c0 == null) c0 = first;
        // جدول الأيام مرة واحدة لكل القواعد: ci = رقم اليوم في الجدول، وwd = يوم الأسبوع (٠ = الأحد)
        String[] key = new String[n + 1];
        java.util.Calendar[] dy = new java.util.Calendar[n + 1];
        for (int i = 0; i <= n; i++) {
            dy[i] = (java.util.Calendar) first.clone();
            dy[i].add(java.util.Calendar.DAY_OF_MONTH, i);
            key[i] = PrayerCalc.key(dy[i]);
        }
        int ci0 = PrayerCalc.daysBetween(c0, first), wd0 = first.get(java.util.Calendar.DAY_OF_WEEK) - 1;
        for (int ri = 0; ri < fx.length(); ri++) {
            JSONObject r = fx.optJSONObject(ri);
            if (r == null) continue;
            // An upgrade can run the cached schedule before the app has synced new calendar masks.
            if ("occasions".equals(r.optString("go"))) {
                String id = r.optString("id");
                if ("al-rm_oc_h1_1".equals(id) || "al-rm_oc_h3_12".equals(id) || "al-rm_oc_h7_27".equals(id)) continue;
            }
            String ti = r.optString("ti", ""), b = r.optString("b", ""), w = r.optString("w", ""), q = r.optString("q", ""),
                d1 = r.optString("d", ""), f = r.optString("f", "");
            long at0 = r.optLong("at", 0);
            if (at0 > 0) { if (at0 >= from && at0 < to) put(out, r, at0, ti, b); continue; }
            JSONArray bl = r.optJSONArray("bl"), bp = r.optJSONArray("bp");
            java.util.Calendar fc = f.isEmpty() ? null : PrayerCalc.parse(f, zone);
            int f0 = fc == null ? 0 : Math.max(0, PrayerCalc.daysBetween(c0, fc));
            for (int i = 0; i <= n; i++) {
                int ci = ci0 + i;
                boolean on = !d1.isEmpty() ? d1.equals(key[i])
                    : !q.isEmpty() ? ci >= 0 && ci < q.length() && q.charAt(ci) == '1'
                    : day(w, wd0 + i);
                if (!on || (fc != null && key[i].compareTo(f) < 0)) continue;
                long at = PrayerCalc.wall(dy[i], r.optInt("h", 0), r.optInt("m", 0), zone);
                if (at < from || at >= to) continue;
                String t = b;
                if (bl != null && bl.length() > 0) t = bl.optString(Math.floorMod(r.optInt("bi", 0) + ci, bl.length()), b);
                else if (bp != null) {
                    // رقم الورد = اللي قبل الجدول (i0) + أيام القراءة من أول الجدول (أو من بداية الختمة) لحد اليوم ده
                    int s = r.optInt("i0", 0);
                    for (int j = f0; j <= ci; j++) if (day(w, wd0 + j - ci0)) s++;
                    if (s <= r.optInt("n", 0)) t = bp.optString(0, "") + PrayerCalc.digits(String.valueOf(s), ar) + bp.optString(1, "");
                }
                put(out, r, at, ti, t);
            }
        }
    }

    private static boolean day(String w, int wd) { return w.length() == 7 && w.charAt(Math.floorMod(wd, 7)) == '1'; }

    private static void put(List<Ev> out, JSONObject r, long at, String ti, String b) {
        Ev e = new Ev(at, FX, ti, b, r.optString("ch", "awbah-alarm"), r.optString("go", ""));
        e.id = r.optString("id", "");
        out.add(e);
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

    /** إشعار الصلاة اللي فات وقته بأكتر من ١٠ دقايق مالوش لازمة. لكن المنبه (دوا، موعد) والموبايل كان مقفول وقته بينزل لحد ١٢ ساعة بعده،
     *  زي ما Capacitor كان بيعمل بعد إعادة التشغيل */
    static final long LATE = 10 * 60000L, LATE_FX = 12 * 3600000L;

    // Only devotional reminders can move. In particular never move a personal alarm, iqama or iftar.
    static boolean flexible(Ev e) {
        return "sl".equals(e.kind) || "duha".equals(e.kind) || "third".equals(e.kind)
            || (FX.equals(e.kind) && ("dm".equals(e.id) || "gh".equals(e.id)
                || e.id.startsWith("kh-") || e.id.startsWith("al-rm_")));
    }

    static List<Ev> delivery(JSONObject d, long from, long to, java.util.TimeZone zone) {
        if (d == null || !d.optBoolean("dqOn", true)) return events(d, from, to, zone);
        // A prior day's event may move across midnight. Filtering on the original time would lose it
        // when another notification fires or the app is opened during the quiet window.
        List<Ev> out = new ArrayList<>();
        for (Ev e : events(d, from - DAY, to, zone)) {
            if (flexible(e)) e.at = PrayerCore.afterPrayer(d, e.at);
            if (e.at >= from && e.at < to) out.add(e);
        }
        java.util.Collections.sort(out, (a, b) -> Long.compare(a.at, b.at));
        return out;
    }

    /** اللي لسه ما اتنشرش لحد to: بعد آخر إشعار اتنشر (noteLast)، ومش أقدم من مهلة نوعه */
    private static List<Ev> pending(JSONObject d, SharedPreferences sp, long now, long to) {
        long last = sp.getLong("noteLast", 0);
        // أول مرة (تحديث من نسخة كانت إشعاراتها من Capacitor)، أو ساعة الموبايل كانت سابقة واتظبطت: نبدأ من دلوقتي،
        // وإلا كل الإشعارات كانت هتقف لحد ما الوقت الغلط ده ييجي
        if (last <= 0 || last > now + 60000L) { last = now; sp.edit().putLong("noteLast", now).apply(); }
        List<Ev> L = delivery(d, Math.max(now - LATE_FX, last + 1), to, java.util.TimeZone.getDefault()), out = new ArrayList<>();
        for (Ev e : L) if (FX.equals(e.kind) || e.at >= now - LATE) out.add(e);
        return out;
    }

    /** التطبيق ظاهر: اللي وقته عدّى لحد دلوقتي ظهر جوّه (أو الإعداد لسه متغيّر)، فما يتنشرش متأخر. بيتنادى كمان لحظة ما التطبيق
     *  يختفي (MainActivity.onPause): منبّه اتأخر شوية ما ينزّلش اللي الصفحة لسه عارضاه. */
    static synchronized void seen(Context c, long now) {
        SharedPreferences sp = c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE);
        long last = sp.getLong("noteLast", 0);
        if (last < now || last > now + 60000L) sp.edit().putLong("noteLast", now).apply();
    }

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) قبل ما بيانات جديدة تتحفظ: اللي وقته جه بالقواعد القديمة يتنشر، وبعدها نبدأ من دلوقتي. وإلا منبه «٩ الصبح»
     *  اتضاف الضهر من موبايل تاني (والتطبيق شغال في الخلفية) كان هينزل على طول كأنه فات الهاتف وهو مقفول. */
    static synchronized void settle(Context c, long now) {
        due(c, PrayerCore.load(c), now);
        seen(c, now);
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
        List<Ev> L = pending(d, sp, now, now + 15 * DAY);
        if (L.isEmpty()) L = pending(d, sp, now, now + 400 * DAY);   // منبّه لمرة واحدة بعد شهر، والباقي كله مقفول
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

    /** المنبّه رن: كل اللي وقته جه (ومش متأخر أكتر من مهلته) يتنشر مرة واحدة، وبعدين اللي بعده يتجدول.
     *  (مراجعة ٢٢ ديسمبر ٢٠٢٦) النهاية «دلوقتي» بالظبط، من غير أي سماح لقدّام: كان فيه ٣٠ ثانية، فلو تنبيه «قبل الأذان» اتأخر
     *  ورن في آخر نص دقيقة قبل المغرب، كان «حان وقت الإفطار» بينزل معاه بدري. ولو المنبّه نفسه رن بدري بجزء من الثانية:
     *  مفيش حاجة تتنشر ولا تتسجّل، وschedule بيحط نفس الموعد تاني. */
    static synchronized void fire(Context c) {
        long now = System.currentTimeMillis();
        JSONObject d = PrayerCore.load(c);
        due(c, d, now);
        schedule(c, d, now);
    }

    private static void due(Context c, JSONObject d, long now) {
        SharedPreferences sp = c.getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE);
        List<Ev> L = pending(d, sp, now, now + 1L);
        long last = sp.getLong("noteLast", 0), mx = last;
        for (Ev e : L) {
            mx = Math.max(mx, e.at);
            if (!PrayerCore.foreground) post(c, e, (flexible(e) || "post".equals(e.kind)) && PrayerCore.prayerQuiet(d, now));
        }
        if (mx > last) sp.edit().putLong("noteLast", mx).apply();
    }

    /** رقم الإشعار: ٧١٠١–٧١٠٩ لأنواع الصلاة، ورقم ثابت من اسم الموعد للمنبهات وغيرها (بعيد عن أرقام التطبيق كلها) */
    static int idOf(Ev e) {
        if (FX.equals(e.kind)) return 0x10000000 | (e.id.hashCode() & 0x0FFFFFFF);
        for (int i = 0; i < KINDS.length; i++) if (KINDS[i].equals(e.kind)) return 7101 + i;
        return 7100;
    }

    static void post(Context c, Ev e) { post(c, e, false); }

    private static void post(Context c, Ev e, boolean duringPrayer) {
        try {
            boolean salat = "sl".equals(e.kind) && "awbah-salat".equals(e.ch);
            boolean quiet = duringPrayer || (salat ? SalatService.quiet(c) : PrayerCore.muted(c));
            if (salat && !quiet && SalatService.start(c, e)) return;
            NotificationManagerCompat.from(c).notify(idOf(e), reminder(c, e).setSilent(quiet).build());
        } catch (Exception ignored) { }   // notification permission revoked
    }

    /** «جرّبه على هاتفك الآن»: نفس شكل الإشعار الحقيقي وقناته وصوته، من غير أي جدولة. رقم واحد (٧١٠٠) فالتجربة الجديدة
     *  بتحل محل القديمة، وبتختفي لوحدها بعد دقيقتين. */
    static final int PREVIEW = 7100;
    static void preview(Context c, String title, String body, String ch) {
        Ev e = new Ev(System.currentTimeMillis(), "preview", title, body, ch, "");
        NotificationManagerCompat.from(c).cancel(PREVIEW);   // وإلا أندرويد يحدّث القديم من غير ما ينزل من فوق تاني
        NotificationManagerCompat.from(c).notify(PREVIEW, reminder(c, e).setSubText("معاينة").setTimeoutAfter(120000L).build());
    }

    static NotificationCompat.Builder reminder(Context c, Ev e) {
        return new NotificationCompat.Builder(c, e.ch)
                .setSmallIcon(R.drawable.ic_stat_awbah)
                .setColor(0xFF0F3D2E)
                .setContentTitle(e.title)
                .setContentText(e.body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(e.body))
                .setAutoCancel(true)
                .setWhen(e.at)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setContentIntent(open(c, e.go, idOf(e)));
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
