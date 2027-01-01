package com.awbah.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.content.res.AssetFileDescriptor;
import android.media.MediaPlayer;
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
 *   ev:   [ { n: "الظهر", k: "dhuhr" (fajr|dhuhr|jumua|asr|maghrib|isha → audio/left/p_<k>.mp3), s: "12:05 م", t: epochMs, iq: minutes, v: 1 if this prayer's reminders are on }, … ]   sorted
 *   days: [ { d: "2026-11-28", p: [ [name, "5:01 ص", epochMs], … 6 ] }, … ] }
 */
public final class PrayerCore {
    static final String PREFS = "awbah_prayer";
    static final String CH = "awbah-next2";
    static final String CH_OLD = "awbah-next";
    static final int NOTIF_ID = 7001;
    static final String ACTION = "com.awbah.app.PRAYER_TICK";
    static final String ACTION_MUTE = "com.awbah.app.MUTE30", ACTION_UNMUTE = "com.awbah.app.UNMUTE";

    private PrayerCore() {}

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) في أول لحظات من فتح التطبيق الصفحة لسه ما قرتش المنبهات، فبتبعت القواعد من غير fx: المواعيد اللي عندنا
     *  بتفضل زي ما هي لحد ما تبعتها كاملة. لو اتقفل قبلها ما يضيعش منبه. */
    static void save(Context c, String json) {
        android.content.SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONObject n = new JSONObject(json), rx = n.optJSONObject("rx");
            if (rx != null && !rx.has("fx")) {
                String old = sp.getString("data", null);
                JSONObject o = old == null ? null : new JSONObject(old).optJSONObject("rx");
                JSONArray fx = o == null ? null : o.optJSONArray("fx");
                if (fx != null) {
                    rx.put("fx", fx);
                    rx.put("fc0", o.optString("fc0", o.optString("c0")));   // أرقام أيامها محسوبة من أول الجدول القديم
                    json = n.toString();
                }
            }
        } catch (Exception ignored) { }
        sp.edit().putString("data", json).apply();
    }

    static JSONObject load(Context c) {
        try {
            String s = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", null);
            if (s == null) return null;
            JSONObject o = new JSONObject(s);
            // (بعد ١٧٧) لو الصفحة ما اتفتحتش من ١٤ يوم: الموبايل بيكمّل المواقيت بنفسه (في الذاكرة بس) — كل اللي بيقرا من هنا بيشوفها
            PrayerCalc.repair(o);   // (بعد ١٨٢) قبل extend: مواقيت يوم تغيير التوقيت من نسخة قديمة
            PrayerCalc.extend(o, System.currentTimeMillis());
            return o;
        } catch (Exception e) { return null; }
    }

    /** What to show right now: either "iqama of X in …" or "X at hh:mm, in …". */
    static final class State {
        String title = "", label = "", name = "", when = "";   // when: the time shown beside the name ("2:37 م")
        String nm = "", shortLabel = "";   // (بناء ١٤٣) nm: الاسم المختصر اللي كتبه المستخدم، shortLabel: الحالة بلا «متبقٍّ على»
        long target = 0;      // countdown target (epoch ms)
        long nextChange = 0;  // when this state stops being true
        boolean iqama = false;
    }

    static State state(JSONObject d, long now) {
        State st = new State();
        if (d == null) return st;
        st.nm = d.optString("nm", "");   // (بناء ١٤٣) الاسم من الإعدادات، والودجت بيناديه بيه
        JSONArray ev = d.optJSONArray("ev");
        if (ev == null) return st;
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t"), iqEnd = t + e.optLong("iq") * 60000L;
            String n = e.optString("n");
            if (now >= t && now < iqEnd) {
                st.iqama = true; st.name = n; st.when = e.optString("s"); st.target = iqEnd; st.nextChange = iqEnd;
                st.title = "إقامة صلاة " + n; st.label = "متبقٍّ على الإقامة"; st.shortLabel = "الإقامة";
                return st;
            }
            if (t > now) {
                // (build 100) between the end of Fajr's iqama and sunrise, the next time is الشروق (Fajr's time ends there), not الظهر
                long sr = sunriseBetween(d, now, t);
                if (sr > 0) {
                    st.name = "الشروق"; st.when = sunriseLabel(d, sr); st.target = sr; st.nextChange = sr;
                    st.title = "الشروق " + sunriseLabel(d, sr); st.label = "متبقٍّ على الشروق"; st.shortLabel = "الشروق";
                    return st;
                }
                st.name = n; st.when = e.optString("s"); st.target = t; st.nextChange = t;
                st.title = n + " " + e.optString("s"); st.label = "متبقٍّ على أذان " + n; st.shortLabel = "أذان " + n;
                return st;
            }
        }
        return st;
    }

    /** the sunrise time (row 1 of each day in "days") that falls after now and before the next prayer, or 0 */
    static long sunriseBetween(JSONObject d, long now, long before) {
        JSONArray days = d.optJSONArray("days");
        if (days == null) return 0;
        for (int i = 0; i < days.length(); i++) {
            JSONObject o = days.optJSONObject(i);
            JSONArray p = o == null ? null : o.optJSONArray("p");
            JSONArray r = p == null || p.length() < 2 ? null : p.optJSONArray(1);
            if (r == null) continue;
            long t = r.optLong(2);
            if (t > now && t < before) return t;
        }
        return 0;
    }

    static String sunriseLabel(JSONObject d, long t) {
        JSONArray days = d.optJSONArray("days");
        if (days == null) return "";
        for (int i = 0; i < days.length(); i++) {
            JSONObject o = days.optJSONObject(i);
            JSONArray p = o == null ? null : o.optJSONArray("p");
            JSONArray r = p == null || p.length() < 2 ? null : p.optJSONArray(1);
            if (r != null && r.optLong(2) == t) return r.optString(1);
        }
        return "";
    }

    static void refresh(Context c) { refresh(c, null); }

    /** done: the receiver's async result, finished once any spoken reminder is over (null outside a receiver). */
    static void refresh(Context c, BroadcastReceiver.PendingResult done) { refresh(c, done, false); }

    /** boot: جايين من BOOT_COMPLETED */
    static void refresh(Context c, BroadcastReceiver.PendingResult done, boolean boot) {
        refresh(c, done, boot, null, null);
    }

    static void refreshWidgets(Context c, int[] fullIds, int[] smallIds) {
        refresh(c, null, false, fullIds, smallIds);
    }

    private static void refresh(Context c, BroadcastReceiver.PendingResult done, boolean boot,
                                int[] fullIds, int[] smallIds) {
        JSONObject d = load(c);
        long now = System.currentTimeMillis();
        State st = state(d, now);
        try { notifyNext(c, d, st); } catch (Exception ignored) {}
        try { WidgetUi.update(c, d, st, now, fullIds, smallIds); } catch (Exception ignored) {}
        try { adhanIfDue(c, d, now, boot); } catch (Exception ignored) {}
        try { scheduleAdhanAlarm(c, d, now); } catch (Exception ignored) {}
        try { scheduleDhikr(c, d, now); } catch (Exception ignored) {}
        try { scheduleAzkar(c, d, now); } catch (Exception ignored) {}
        try { scheduleIqamaAlarm(c, d, now); } catch (Exception ignored) {}
        try { PrayerNotes.schedule(c, d, now); } catch (Exception ignored) {}   // (بعد ١٧٧) «قبل الأذان» والصلاة على النبي وغيرهم
        // wake exactly when the state changes: the old +1000 left the countdown running past zero («−٠٠:٠٣»),
        // and at least every 15 minutes, so a delayed alarm can never leave a stale countdown on screen
        long next = st.nextChange > now ? st.nextChange : now + 6 * 3600 * 1000L;
        boolean watching = (d != null && d.optBoolean("on", false)) || widgetCount(c) > 0;
        boolean tick = false;   // (بعد ١٧٧) الصحيان ده لتحديث العدّاد على الشاشة بس
        if (watching && next > now + 15 * 60000L) { next = now + 15 * 60000L; tick = true; }
        try { scheduleSpeak(c, nextSpeak(d, now + 1000)); } catch (Exception ignored) {}
        long mu = muteUntil(c);
        if (mu > now && mu < next) { next = mu + 1000; tick = false; }
        if (tick) scheduleTick(c, next);
        else schedule(c, next);
        // (build 108) the change itself (adhan → iqama → الشروق → next adhan) gets its own setAlarmClock alarm, the
        // kind the adhan uses: phones (Oppo, Xiaomi and others) hold back setExactAndAllowWhileIdle in deep sleep, so the
        // notification stayed on Fajr instead of counting down to الشروق until the phone woke up
        scheduleChange(c, watching && st.nextChange > now ? st.nextChange : 0);
        String say = null;
        try { say = dueSpeech(c, d, now); } catch (Exception ignored) {}
        if (say != null) speak(c, say, done);
        else if (done != null) done.finish();
    }

    // ---------- the adhan itself: the app plays it, so the sound belongs to the app ----------
    /** true while the app is on screen; the page plays the adhan then, and this side stays quiet */
    static volatile boolean foreground = false;
    static void setForeground(boolean f) { foreground = f; }

    /** one setAlarmClock alarm for the next adhan, straight to AdhanService. It re-arms on every refresh
     *  (page sync, boot, update, clock change, each adhan), so it never runs out. */
    static void scheduleAdhanAlarm(Context c, JSONObject d, long now) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, AdhanService.class);
        PendingIntent pi = Build.VERSION.SDK_INT >= 26
            ? PendingIntent.getForegroundService(c, 7405, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
            : PendingIntent.getService(c, 7405, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        JSONArray ev = d == null ? null : d.optJSONArray("ev");
        if (d == null || ev == null) { am.cancel(pi); schedLog(c, now, false, d == null ? "nodata" : "noev", null, "", 0); return; }
        if (!d.optBoolean("adhan", true)) { am.cancel(pi); schedLog(c, now, false, "off", null, "", 0); return; }
        boolean any = false;   // a future prayer exists, but its adhan is off
        for (int k = 0; k < ev.length(); k++) {
            JSONObject e = ev.optJSONObject(k);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t <= now) continue;   // (٢٣ ديسمبر) كانت now + 1000: تحديث في آخر ثانية قبل الأذان كان بيشيل منبّهه ويحط اللي بعده
            if (e.optInt("v", 1) == 0) { any = true; continue; }
            boolean fajr = "fajr".equals(e.optString("k", ""));
            String voice = voiceOf(d, e, fajr);
            Intent x = new Intent(c, AdhanService.class)
                .putExtra("file", voice).putExtra("name", e.optString("n", "")).putExtra("at", t).putExtra("fajr", fajr)
                .putExtra("cut", e.optLong("cut", 0));   // (بعد ١٧٧) الأذان المختصر
            PendingIntent px = Build.VERSION.SDK_INT >= 26
                ? PendingIntent.getForegroundService(c, 7405, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
                : PendingIntent.getService(c, 7405, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            // (بعد ١٧٦، المرحلة الأولى ٦) الخطأ كان بيتبلع فمحدش يعرف إن الأذان ما اتجدولش. على أندرويد ١٢ لو إذن
            // «المنبّهات والتذكيرات» اتقفل setAlarmClock بيرمي SecurityException (وثيقة «Schedule alarms»). ما بنحطّش منبّه
            // غير دقيق يشغّل الخدمة بداله: المنبّه غير الدقيق مش من استثناءات تشغيل خدمة في المقدمة من الخلفية (وثيقة
            // «Restrictions on starting a foreground service from the background»). الأذان ساعتها بيوصل متأخر من
            // scheduleChange ← PrayerReceiver ← adhanIfDue ← startAdhan (اللي بيرجع للإشعار لو الخدمة اترفضت)، وإحنا بنكتب السبب.
            String why = "";
            boolean ok = true;
            try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, openApp(c)), px); }
            catch (SecurityException se) { ok = false; why = "deny"; }
            catch (Exception ex) { ok = false; why = "error"; }
            schedLog(c, now, ok, why, e, voice, t);
            return;
        }
        am.cancel(pi);
        schedLog(c, now, false, any ? "off" : "noev", null, "", 0);
    }

    /** (بعد ١٧٦) one voice rule for the real adhan and «جرّب الأذان»: the prayer's own voice (vo, build 162), else the
     *  Fajr or general voice. The test used to skip vo, so a special Asr voice was never what the test played. */
    static String voiceOf(JSONObject d, JSONObject e, boolean fajr) {
        String voice = d == null ? "" : fajr ? d.optString("fvoice", "fajr-makkah") : d.optString("voice", "qatami");
        String vo = e == null ? "" : e.optString("vo", "");
        if (vo != null && !vo.isEmpty()) voice = vo;
        if (voice == null || voice.isEmpty()) voice = fajr ? "fajr-makkah" : "qatami";
        return voice;
    }

    /** (بعد ١٧٦) the result of the last adhan scheduling, read by the readiness card (adhanSched):
     *  ok, why (""|deny|error|off|noev|nodata), the prayer, its time and voice, and whether the alarm is exact. */
    static void schedLog(Context c, long now, boolean ok, String why, JSONObject e, String voice, long t) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSONObject o = new JSONObject();
            o.put("at", now); o.put("ok", ok); o.put("why", why);
            o.put("t", t); o.put("n", e == null ? "" : e.optString("n", "")); o.put("k", e == null ? "" : e.optString("k", ""));
            o.put("file", voice);
            o.put("exact", am == null || Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms());
            c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("adhanSched", o.toString()).apply();
        } catch (Exception ignored) { }
    }
    static String adhanSched(Context c) {
        try { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("adhanSched", ""); }
        catch (Exception e) { return ""; }
    }

    /** at the adhan time: play the chosen voice (AdhanService) unless the page is showing and plays it itself */
    static void adhanIfDue(Context c, JSONObject d, long now) { adhanIfDue(c, d, now, false); }

    /** (بعد ١٨٢) الموبايل اتفتح في دقايق الأذان: أندرويد ١٥+ بيمنع خدمة mediaPlayback تبدأ من BOOT_COMPLETED (وثيقة Behavior changes,
     *  Android 15). فبدل ما نشغّلها من هنا بنحط منبّه (setAlarmClock) بعد شوية، والمنبّه من الحالات المسموحة. */
    static final long BOOT_WAIT = 25000L;
    private static boolean adhanAfterBoot(Context c, String voice, String name, boolean fajr, long at, long cut, long now) {
        if (Build.VERSION.SDK_INT < 35 || now + BOOT_WAIT > at + 230000L) return false;
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            Intent x = new Intent(c, AdhanService.class).putExtra("file", voice).putExtra("name", name).putExtra("at", at).putExtra("fajr", fajr).putExtra("cut", cut);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(now + BOOT_WAIT, openApp(c)),
                PendingIntent.getForegroundService(c, 7431, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            return true;
        } catch (Exception e) { return false; }
    }

    static void adhanIfDue(Context c, JSONObject d, long now, boolean boot) {
        if (d == null || !d.optBoolean("adhan", true)) return;
        JSONArray ev = d.optJSONArray("ev");
        if (ev == null) return;
        android.content.SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t <= 0 || now < t || now > t + 240000L) continue;   // only around the adhan (a delayed alarm still rings)
            if (e.optInt("v", 1) == 0) continue;                     // this prayer is switched off in the settings
            if (p.getLong("adhanAt", 0) == t) return;                // already handled
            p.edit().putLong("adhanAt", t).apply();
            // (build 138) the phone's own service plays the adhan even while the app is open: the page's sound
            // used to die when the screen locked or the app went to the background, so the adhan was cut in half.
            String k = e.optString("k", "");
            boolean fajr = "fajr".equals(k);
            String voice = voiceOf(d, e, fajr);
            // (بعد ١٧٧) نفس مسار AdhanService.play بالظبط، ومعاه قصة الأذان المختصر. (مراجعة ٢٢ ديسمبر) ومعاه وقت الصلاة (t):
            // منبّه الأذان نفسه بييجي في نفس اللحظة، ومن غيره الخدمة كانت بتعيد الأذان من أوله لو الطلب ده وصل بعده
            if (boot && adhanAfterBoot(c, voice, e.optString("n", ""), fajr, t, e.optLong("cut", 0), now)) return;
            startAdhan(c, voice, e.optString("n", ""), "", false, 0, fajr, t, e.optLong("cut", 0));
            return;
        }
    }

    // ---------- (build 98) the sound of the morning / evening adhkar reminder: one alarm for the next one, straight to AzkarService ----------
    // The daily completion key expires at local midnight. Never disable the recurring rule.
    private static boolean azCompleted(JSONObject az, String k, long at) {
        if (az == null) return false;
        String done = az.optString("m".equals(k) ? "doneM" : "doneS", "");
        if (done.isEmpty()) return false;
        java.util.Calendar day = java.util.Calendar.getInstance();
        day.setTimeInMillis(at);
        return done.equals(PrayerCalc.key(day));
    }

    static boolean azEnabled(JSONObject d, String k) {
        JSONObject az = d == null ? null : d.optJSONObject("azk");
        JSONObject rx = d == null ? null : d.optJSONObject("rx");
        JSONObject rule = rx == null ? null : rx.optJSONObject("az");
        return az != null && az.optBoolean("on", false) && (rule == null || rule.optBoolean(k, true))
            && !azCompleted(az, k, System.currentTimeMillis());
    }

    static synchronized void scheduleAzkar(Context c, JSONObject d, long from) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        JSONObject az = d == null ? null : d.optJSONObject("azk");
        JSONArray ts = az == null ? null : az.optJSONArray("ts");
        android.content.SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        long later = sp.getLong("azLater", 0);
        String k = sp.getString("azLaterKind", "s");
        long best = 0;
        // Fold the one-off snooze into the existing alarm. Refresh, clock changes and reboots use the same slot.
        if (later > 0) {
            long due = afterPrayer(d, later);
            if (!azEnabled(d, k) || due < from - 5 * 60000L) {
                sp.edit().remove("azLater").remove("azLaterKind").apply();
            } else {
                best = due;
            }
        }
        long once = best > 0 ? later : 0;
        if (az != null && az.optBoolean("on", false) && ts != null) for (int i = 0; i < ts.length(); i++) {
            JSONObject e = ts.optJSONObject(i);
            if (e == null) continue;
            if (azCompleted(az, e.optString("k", "s"), e.optLong("t"))) continue;
            long t = afterPrayer(d, e.optLong("t"));
            // (مراجعة ٢٢ ديسمبر) refresh في آخر ثانية قبل التذكير: منبّهه محطوط خلاص، فما نستبدلوش باللي بعده (كان بيضيع)
            if (t > from && t <= from + 1000) return;
            if (t > from + 1000 && (best == 0 || t < best)) { best = t; k = e.optString("k", "s"); once = 0; }
        }
        Intent x = new Intent(c, AzkarService.class);
        if (best == 0) {
            PendingIntent none = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7413, x, fl) : PendingIntent.getService(c, 7413, x, fl);
            am.cancel(none);
            return;
        }
        x.putExtra("k", k).putExtra("at", best).putExtra("once", once);
        PendingIntent pi = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7413, x, fl) : PendingIntent.getService(c, 7413, x, fl);
        try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(best, openApp(c)), pi); }
        catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, best, pi); } catch (Exception ignored) { }
        }
    }

    // ---------- (v128) الإقامة: one setAlarmClock alarm for the next one, straight to IqamaService ----------
    /** «قد قامت الصلاة» at the iqama time of the next prayer, played by the app: the notification and the voice are one,
     *  and the notification dismisses itself when the voice ends. Re-armed on every refresh, like the adhan.
     *  Only when the user kept the recorded voice («مع صوت قد قامت الصلاة»); with the plain notification sound the page
     *  keeps scheduling an ordinary notification (natSched). */
    static void scheduleIqamaAlarm(Context c, JSONObject d, long now) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent i = new Intent(c, IqamaService.class);
        PendingIntent none = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7407, i, fl) : PendingIntent.getService(c, 7407, i, fl);
        JSONArray ev = d == null ? null : d.optJSONArray("ev");
        if (d == null || !d.optBoolean("iqn", false) || !d.optBoolean("iqs", true) || ev == null) { am.cancel(none); return; }
        for (int k = 0; k < ev.length(); k++) {
            JSONObject e = ev.optJSONObject(k);
            if (e == null) continue;
            if (e.optInt("v", 1) == 0) continue;   // (مراجعة ٢٢ ديسمبر ٢٠٢٦) الصلاة المقفولة في الإعدادات: لا أذان ولا إقامة
            int iq = e.optInt("iq", 0);
            long t = e.optLong("t") + iq * 60000L;
            if (iq <= 0 || t <= now) continue;
            if (t <= now + 1000) return;   // (مراجعة ٢٢ ديسمبر) آخر ثانية: منبّه الإقامة دي محطوط خلاص، وما نستبدلوش باللي بعدها
            Intent x = new Intent(c, IqamaService.class).putExtra("name", e.optString("n", "")).putExtra("at", t);
            PendingIntent px = Build.VERSION.SDK_INT >= 26
                ? PendingIntent.getForegroundService(c, 7407, x, fl) : PendingIntent.getService(c, 7407, x, fl);
            try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, openApp(c)), px); } catch (Exception ignored) { }
            return;
        }
        am.cancel(none);
    }

    // ---------- «ذكر صوتي متكرر»: one setAlarmClock alarm for the next turn, straight to DhikrService ----------
    static boolean dhikrOn(JSONObject d) {
        JSONObject rp = d == null ? null : d.optJSONObject("rp");
        return rp != null && rp.optBoolean("on", false) && rp.optInt("ev", 0) > 0 && !rp.optString("a", "").isEmpty();
    }

    private static PendingIntent dhikrPi(Context c, JSONObject rp, long at) {
        Intent x = new Intent(c, DhikrService.class);
        if (rp != null) x.putExtra("file", rp.optString("a", "")).putExtra("t", rp.optString("t", "")).putExtra("at", at);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7406, x, fl) : PendingIntent.getService(c, 7406, x, fl);
    }

    /** arm (or cancel) the next dhikr turn. The turn time is kept in the prefs, so a page sync never pushes it away;
     *  a changed choice (another dhikr or another interval) starts a new count from now. */
    static void scheduleDhikr(Context c, JSONObject d, long now) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        android.content.SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!dhikrOn(d)) { am.cancel(dhikrPi(c, null, 0)); p.edit().remove("rpSig").remove("rpNext").apply(); return; }
        JSONObject rp = d.optJSONObject("rp");
        long ev = rp.optInt("ev") * 60000L;
        String sig = rp.optString("a") + "|" + rp.optInt("ev");
        long next = p.getLong("rpNext", 0);
        // next أبعد من فترة كاملة = ساعة الموبايل كانت سابقة واتظبطت: نبدأ عدّ جديد بدل ما الذكر يقف
        if (!sig.equals(p.getString("rpSig", "")) || next <= now + 1000 || next > now + ev + 1000) {
            next = now + ev;
            p.edit().putString("rpSig", sig).putLong("rpNext", next).apply();
        }
        try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(next, openApp(c)), dhikrPi(c, rp, next)); }
        catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, dhikrPi(c, rp, next)); } catch (Exception ignored) { }
        }
    }

    /** a turn arrived: the next one is armed before anything else */
    static void dhikrFired(Context c, JSONObject d, long now) {
        if (!dhikrOn(d)) { scheduleDhikr(c, d, now); return; }
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putLong("rpNext", now + d.optJSONObject("rp").optInt("ev") * 60000L).apply();
        scheduleDhikr(c, d, now);
    }

    /** (build 122) «جرّب التذكير بعد دقيقة»: the adhkar reminder's own service and sound, on a timer.
     *  Its own alarm slot (7416), so the real chain (7413) is left as it is. */
    static void testAzkar(Context c, int sec, String k) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long at = System.currentTimeMillis() + Math.max(5, sec) * 1000L;
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent x = new Intent(c, AzkarService.class).putExtra("k", "m".equals(k) ? "m" : "s").putExtra("at", at).putExtra("test", true);
        PendingIntent pi = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7416, x, fl) : PendingIntent.getService(c, 7416, x, fl);
        try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, openApp(c)), pi); }
        catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); } catch (Exception e2) { am.set(AlarmManager.RTC_WAKEUP, at, pi); }
        }
    }

    static final String ACTION_TEST = "com.awbah.app.ADHAN_TEST";

    /** «جرّب الأذان بعد دقيقة»: the same service and the same voice as a real adhan, on a timer.
     *  It never touches the prayer times or the "already played" mark — it only plays a sound. */
    static String[] testAdhan(Context c, int sec) {
        JSONObject d = load(c), next = null;
        boolean fajr = false;
        if (d != null) {
            JSONArray ev = d.optJSONArray("ev");
            long now = System.currentTimeMillis(), best = 0;
            if (ev != null) for (int i = 0; i < ev.length(); i++) {
                JSONObject e = ev.optJSONObject(i);
                if (e == null) continue;
                long t = e.optLong("t");
                if (t > now && (best == 0 || t < best)) { best = t; next = e; fajr = "fajr".equals(e.optString("k", "")); }
            }
        }
        String voice = voiceOf(d, next, fajr);   // the same voice the next real adhan will play
        String pn = next == null ? "" : next.optString("n", "");
        String title = pn.isEmpty() ? (fajr ? "أذان تجريبي — صوت أذان الفجر" : "أذان تجريبي — صوت الأذان")
                                    : "أذان تجريبي — صوت أذان " + pn;
        long at = System.currentTimeMillis() + Math.max(5, sec) * 1000L;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return null;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        // setAlarmClock: the alarm type the phone's own clock app uses. It leaves Doze, is not delayed, and the
        // alarm may start a foreground service (exempt from the background-start rule). It goes straight to the
        // service, as AOSP DeskClock does: a receiver hop can be killed between the two steps.
        Intent i = new Intent(c, AdhanService.class)
            .putExtra("file", voice).putExtra("name", "").putExtra("title", title)
            .putExtra("test", true).putExtra("sched", at)
            .putExtra("cut", next == null ? 0 : next.optLong("cut", 0));   // (بعد ١٧٧) التجربة زي الأذان الجاي بالظبط
        PendingIntent pi = Build.VERSION.SDK_INT >= 26
            ? PendingIntent.getForegroundService(c, 7403, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
            : PendingIntent.getService(c, 7403, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        try {
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, openApp(c)), pi);
        } catch (SecurityException e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); } catch (Exception e2) { am.set(AlarmManager.RTC_WAKEUP, at, pi); }
        }
        // the line is written now, so «جرّبت ومفيش حاجة» can be told apart from «جرّبت ومتأخر»
        try {
            JSONObject o = new JSONObject();
            o.put("file", voice); o.put("test", true); o.put("sched", at);
            o.put("start", 0); o.put("end", 0); o.put("dur", 0); o.put("why", "");
            o.put("ignored", 0); o.put("locked", false); o.put("exact", exact);
            c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("adhanLog", o.toString()).apply();
        } catch (Exception ignored) { }
        return new String[]{ voice, pn };
    }

    /** start the adhan from anywhere (page, alarm receiver), and never lose it: if the phone refuses to
     *  start a service in the background, the old notification rings instead */
    static void startAdhan(Context c, String file, String name, String title, boolean test, long sched, boolean fajr) {
        startAdhan(c, file, name, title, test, sched, fajr, 0L);
    }

    /** `at` is the prayer time (ms) when the page asks for the adhan itself, so the alarm that follows stays silent */
    static void startAdhan(Context c, String file, String name, String title, boolean test, long sched, boolean fajr, long at) {
        startAdhan(c, file, name, title, test, sched, fajr, at, 0L);
    }

    /** cut: (بعد ١٧٧) «الأذان المختصر» بالملّي ثانية، ٠ = كامل. بترجع false لو أندرويد رفض الخدمة واتبعت الإشعار بدالها */
    static boolean startAdhan(Context c, String file, String name, String title, boolean test, long sched, boolean fajr, long at, long cut) {
        Intent i = new Intent(c, AdhanService.class)
            .putExtra("file", file).putExtra("name", name).putExtra("title", title)
            .putExtra("test", test).putExtra("sched", sched).putExtra("fajr", fajr).putExtra("at", at).putExtra("cut", cut);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
            return true;
        } catch (Exception e) {
            adhanFallback(c, name, fajr);
            return false;
        }
    }

    /** the page played the adhan: remember the prayer time, so the alarm does not play it a second time */
    static void markAdhanAt(Context c, long at) {
        try { c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putLong("adhanAt", at).apply(); }
        catch (Exception ignored) { }
    }


    /** A notification's sound does not stop the adhan: it lowers it for a moment, and the adhan comes back
     *  when the notification's sound ends - like any prayer app. We hold audio focus while the adhan plays
     *  (whoever plays it, the service or the page) and only track «duck me» events; a permanent focus loss
     *  never stops the adhan - only a call, a button, or removing the notification does. */
    static volatile boolean adhanDuck = false;
    private static AudioManager.OnAudioFocusChangeListener adhanFocusL = null;
    private static AudioFocusRequest adhanFocusReq = null;

    static volatile long adhanFocusAt = 0;   // elapsedRealtime لما الأذان أخد الصوت
    static synchronized boolean adhanFocusHeld() { return adhanFocusL != null; }

    /** (بعد ١٨٢) نتيجة الطلب كانت بتتساب: لو أندرويد رفض (REQUEST_FAILED) كنا بنفتكر إن الصوت معانا، فالتلاوة تفضل شغالة فوق الأذان
     *  ومفيش محاولة تانية. دلوقتي الرفض = مش ماسكين، وAdhanService بيعيد الطلب. وأندرويد ١٥+ بيرفض أي طلب من تطبيق في الخلفية
     *  من غير خدمة في المقدمة (developer.android.com: Behavior changes, Android 15 · Audio focus)، فالطلب لازم ييجي بعد startForeground. */
    static synchronized void adhanFocus(Context c, boolean on) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (on) {
                int got;
                if (adhanFocusL != null) return;          // already held: a second adhan keeps the same hold
                adhanDuck = false;
                adhanFocusAt = android.os.SystemClock.elapsedRealtime();   // قبل الطلب: التلاوة بتقف وقت الطلب نفسه
                adhanFocusL = focus -> {
                    if (focus == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK
                        || focus == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) adhanDuck = true;
                    else if (focus == AudioManager.AUDIOFOCUS_GAIN) adhanDuck = false;
                };
                if (Build.VERSION.SDK_INT >= 26) {
                    // (بعد ١٧٨، دراسة المرحلة ٢) GAIN_TRANSIENT بدل GAIN: الأذان صوت مؤقت، فالتلاوة (أوبة أو أي تطبيق) تقف وقته
                    // وترجع لوحدها بعده. AudioManager.java: GAIN_TRANSIENT = «temporary… expected to last a short amount of time»،
                    // وChromium AudioFocusDelegate: LOSS_TRANSIENT → onSuspend، وGAIN بعدها → onResume. مع GAIN كانت التلاوة بتقف خالص.
                    AudioFocusRequest req = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                        .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                        .setOnAudioFocusChangeListener(adhanFocusL)
                        .build();
                    adhanFocusReq = req;
                    got = am.requestAudioFocus(req);
                } else {
                    got = am.requestAudioFocus(adhanFocusL, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
                }
                if (got != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) { adhanFocusL = null; adhanFocusReq = null; }
            } else {
                adhanDuck = false;
                AudioManager.OnAudioFocusChangeListener l = adhanFocusL;
                adhanFocusL = null;
                if (l == null) return;
                if (Build.VERSION.SDK_INT >= 26 && adhanFocusReq != null) {
                    am.abandonAudioFocusRequest(adhanFocusReq);
                    adhanFocusReq = null;
                } else {
                    am.abandonAudioFocus(l);
                }
            }
        } catch (Exception ignored) { }
    }

    /** (بعد ١٨٢) التذكيرات (أذكار، ذكر متكرر، إقامة): رفض الصوت والموبايل بيرنّ أو في مكالمة = نسكت. أي رفض تاني ما بيسكّتهاش.
     *  MODE_RINGTONE لوحده مش كفاية: بيظهر لحاجات تانية (شوف AdhanService.inCall). */
    static boolean callHolds(Context c, int focusResult) {
        if (AdhanService.inCall(c)) return true;
        if (focusResult == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return false;
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            return am != null && am.getMode() != AudioManager.MODE_NORMAL;
        } catch (Exception e) { return false; }
    }

    /** the last adhan line for the settings: which voice, was it the test, when, and why it stopped */
    static String adhanLog(Context c) {
        try { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("adhanLog", ""); }
        catch (Exception e) { return ""; }
    }

    /** last resort when the phone refuses to start the adhan service: the old notification with a channel sound */
    static void adhanFallback(Context c, String name, boolean fajr) {
        try {
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, fajr ? "awbah-fajr" : "awbah-adhan")
                .setSmallIcon(R.drawable.ic_stat_awbah)
                .setColor(0xFF0F3D2E)
                .setContentTitle("حان الآن موعد أذان " + name)
                .setContentText("الضغط هنا يوقفه")
                .setAutoCancel(true)
                .setSilent(muted(c))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setContentIntent(openApp(c));
            NotificationManagerCompat.from(c).notify(7003, b.build());
        } catch (Exception ignored) { }
    }

    // ---------- spoken reminder: "بقي على صلاة المغرب عشر دقائق" ----------
    /** recorded clips (real human voice, no synthetic speech): "بقي على صلاة <name>" then "<duration>" */
    static String clipsFor(String key, int m) {
        if (key == null || key.isEmpty()) return null;
        return "p_" + key + ",m_" + m;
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
                return clipsFor(e.optString("k", ""), m);
            }
        }
        return null;
    }

    private static MediaPlayer mp;
    private static Runnable speaking;   // بيوقف «بقي على الصلاة» وهو شغال

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) «إسكات ٣٠ دقيقة» من أي زرار (جوّه التطبيق أو في الإشعار الثابت): كل صوت شغال دلوقتي بيسكت، والتذكيرات
     *  نفسها بتفضل. قبل كده زرار التطبيق كان بيوقف الذكر المتكرر بس، وزرار الإشعار كان بيسيب الإقامة والأذكار شغالين. */
    static void hush(Context c) {
        final Context app = c.getApplicationContext();
        if (Looper.myLooper() != Looper.getMainLooper()) { new Handler(Looper.getMainLooper()).post(() -> hush(app)); return; }
        SalatService.hush();
        DhikrService.stopNow();
        IqamaService.stopNow();
        AzkarService.hush();
        Runnable r = speaking;
        if (r != null) r.run();
        if (AdhanService.playing) {
            try { app.startService(new Intent(app, AdhanService.class).setAction(AdhanService.A_STOP)); } catch (Exception ignored) { }
        }
    }

    static boolean hasClip(Context c, String name) {
        try { AssetFileDescriptor f = c.getAssets().openFd("public/audio/left/" + name + ".mp3"); f.close(); return true; }
        catch (Exception e) { return false; }
    }

    /**
     * plays recorded clips one after another ("p_maghrib,m_10"), as a notification sound, so it stays quiet when the
     * phone is on silent. If any clip is missing it stays silent: the app uses no synthetic voices.
     */
    static void speak(Context c, String clips, BroadcastReceiver.PendingResult done) {
        final Context app = c.getApplicationContext();
        if (silentMode(app) || muted(app) || AdhanService.inCall(app)) {   // (بعد ١٨٢) ولا كلمة جوّه مكالمة
            if (done != null) try { done.finish(); } catch (Exception ignored) { } return; }
        final Handler h = new Handler(Looper.getMainLooper());
        final boolean[] over = {false};
        final Runnable finish = () -> {
            if (over[0]) return;
            over[0] = true;
            speaking = null;
            try { if (mp != null) mp.release(); } catch (Exception ignored) {}
            mp = null;
            if (done != null) try { done.finish(); } catch (Exception ignored) {}
        };
        final String[] list = clips == null ? new String[0] : clips.split(",");
        for (String n : list) if (!hasClip(app, n)) { finish.run(); return; }
        if (list.length == 0) { finish.run(); return; }
        speaking = finish;
        h.postDelayed(finish, 9000); // a receiver may not stay awake longer than ~10 s
        final int[] i = {0};
        final Runnable[] next = new Runnable[1];
        next[0] = () -> {
            if (over[0]) return;
            if (i[0] >= list.length || AdhanService.inCall(app)) { finish.run(); return; }
            try {
                if (mp != null) mp.release();
                AssetFileDescriptor f = app.getAssets().openFd("public/audio/left/" + list[i[0]++] + ".mp3");
                mp = new MediaPlayer();
                mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                mp.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                f.close();
                mp.setOnCompletionListener(x -> h.post(next[0]));
                mp.setOnErrorListener((x, a, b) -> { h.post(finish); return true; });
                mp.prepare();
                mp.start();
            } catch (Exception e) { finish.run(); }
        };
        h.post(next[0]);
    }

    /** Silent, vibrate-only or Do Not Disturb: the user asked for no sound at all then (adhan, repeated dhikr, spoken
     *  reminders). Fails open: if the phone will not tell us, we answer false and everything plays as before. */
    static boolean silentMode(Context c) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am != null && am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return true;
        } catch (Throwable ignored) { }
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    int f = nm.getCurrentInterruptionFilter();
                    if (f == android.app.NotificationManager.INTERRUPTION_FILTER_NONE
                        || f == android.app.NotificationManager.INTERRUPTION_FILTER_ALARMS
                        || f == android.app.NotificationManager.INTERRUPTION_FILTER_PRIORITY) return true;
                }
            }
        } catch (Throwable ignored) { }
        return false;
    }

    /** (build 98) «إسكات ٣٠ دقيقة»: every sound of the app (adhan, repeated dhikr, spoken reminders, adhkar reminder) stays
     *  quiet until this time — for someone already in the mosque. The notifications still appear. */
    static long muteUntil(Context c) {
        try { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong("muteUntil", 0); } catch (Exception e) { return 0; }
    }
    static boolean muted(Context c) { return muteUntil(c) > System.currentTimeMillis(); }
    static void setMute(Context c, long until) {
        try { c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putLong("muteUntil", until).apply(); } catch (Exception ignored) { }
    }

    /** Do Not Disturb is on while the ringer itself is normal: the Fajr adhan still plays then (to wake for it);
     *  silent or vibrate set by hand keeps it quiet. */
    static boolean dndOnly(Context c) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am != null && am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return false;
            if (Build.VERSION.SDK_INT >= 23) {
                android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    int f = nm.getCurrentInterruptionFilter();
                    return f == android.app.NotificationManager.INTERRUPTION_FILTER_NONE
                        || f == android.app.NotificationManager.INTERRUPTION_FILTER_ALARMS
                        || f == android.app.NotificationManager.INTERRUPTION_FILTER_PRIORITY;
                }
            }
        } catch (Throwable ignored) { }
        return false;
    }

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) «عدم الإزعاج» سايب المنبهات (والأذان صوته على قناتها) تتسمع؟ null = الهاتف ما قالش.
     *  «كتم كامل» بيمنعها، و«المنبهات فقط» بيسيبها، و«الأولوية» حسب اختيار المستخدم من أندرويد ٩، وقبله كانت دايمًا مسموحة.
     *  من ١١: getConsolidatedNotificationPolicy هي السياسة الشغالة فعلًا، لأن getNotificationPolicy بقت ترجّع قاعدة التطبيق نفسه
     *  (NotificationManagerService في مصدر أندرويد). */
    static Boolean alarmsHeard(Context c) {
        try {
            if (Build.VERSION.SDK_INT < 23) return true;
            android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            int f = nm.getCurrentInterruptionFilter();
            if (f == android.app.NotificationManager.INTERRUPTION_FILTER_NONE) return false;
            if (f == android.app.NotificationManager.INTERRUPTION_FILTER_ALL || f == android.app.NotificationManager.INTERRUPTION_FILTER_ALARMS) return true;
            if (f != android.app.NotificationManager.INTERRUPTION_FILTER_PRIORITY) return null;
            if (Build.VERSION.SDK_INT < 28) return true;
            android.app.NotificationManager.Policy p = Build.VERSION.SDK_INT >= 30 ? nm.getConsolidatedNotificationPolicy() : nm.getNotificationPolicy();
            return p == null ? null : (p.priorityCategories & android.app.NotificationManager.Policy.PRIORITY_CATEGORY_ALARMS) != 0;
        } catch (Throwable e) { return null; }
    }

    /** مستوى صوت المنبه (قناة الأذان)، أو −1 لو الهاتف ما قالش */
    static int alarmVolume(Context c) {
        try { return ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).getStreamVolume(AudioManager.STREAM_ALARM); } catch (Throwable e) { return -1; }
    }

    // Keep the requested time intact. Compute a delivery time from the latest prayer calendar.
    static long afterPrayer(JSONObject d, long at) {
        if (d == null || !d.optBoolean("dqOn", true)) return at;
        JSONArray ev = d.optJSONArray("ev");
        if (ev == null) return at;
        int dq = d.optInt("dq", 15);
        long previous;
        do {
            previous = at;
            for (int i = 0; i < ev.length(); i++) {
                JSONObject e = ev.optJSONObject(i);
                if (e == null) continue;
                long t = e.optLong("t");
                if (t > 0 && t <= at) at = Math.max(at, t + (e.optInt("iq", 0) + (long)dq) * 60000L);
            }
        } while (at > previous);
        return at;
    }

    static boolean prayerQuiet(JSONObject d, long now) { return afterPrayer(d, now) > now; }

    static PendingIntent muteIntent(Context c, boolean mute) {
        Intent i = new Intent(c, PrayerReceiver.class).setAction(mute ? ACTION_MUTE : ACTION_UNMUTE);
        return PendingIntent.getBroadcast(c, mute ? 7411 : 7412, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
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
                // IMPORTANCE_DEFAULT, not LOW: LOW hides the card inside «إشعارات صامتة» on many phones (MIUI, ColorOS …), so it
                // never reaches the status bar. DEFAULT shows it there, with no sound and no vibration.
                NotificationChannel ch = new NotificationChannel(CH, "الصلاة القادمة (إشعار ثابت)", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setSound(null, null);
                ch.enableVibration(false);
                ch.setShowBadge(false);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                ch.setDescription("إشعار ثابت ظاهر في شريط الحالة بالصلاة القادمة والوقت المتبقي عليها، بلا صوت ولا اهتزاز");
                m.createNotificationChannel(ch);
            }
            // the old LOW channel disappears from the settings list once the new one is in use
            if (m.getNotificationChannel(CH_OLD) != null) m.deleteNotificationChannel(CH_OLD);
        }
        String city = d.optString("city", "");
        long mu = muteUntil(c);
        boolean isMuted = mu > System.currentTimeMillis();
        // the countdown sits right beside "متبقٍّ على أذان …" instead of in the header
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.notif_prayer);
        v.setTextViewText(R.id.n_title, st.title);
        v.setTextViewText(R.id.n_label, st.label);
        v.setChronometer(R.id.n_count, SystemClock.elapsedRealtime() + (st.target - System.currentTimeMillis()), null, true);
        v.setChronometerCountDown(R.id.n_count, true);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH)
            .setSmallIcon(R.drawable.ic_stat_awbah)
            .setColor(0xFF0F3D2E)
            .setContentTitle(st.title)
            .setContentText(st.label)
            .setSubText(city.isEmpty() ? null : city)   // city sits in the small header line, away from the main text
            .setShowWhen(false)
            .setCustomContentView(v)
            .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
            .setOngoing(true)
            .setSound(null)                 // silent on every Android version, but visible in the status bar
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openApp(c));
        if (isMuted) {
            java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("h:mm", new Locale("ar", "EG"));
            b.setSubText("🔕 صامت حتى " + f.format(new java.util.Date(mu)));
            b.addAction(0, "إلغاء الإسكات", muteIntent(c, false));
        } else {
            b.addAction(0, "🔕 إسكات ٣٠ دقيقة", muteIntent(c, true));
        }
        try { nm.notify(NOTIF_ID, b.build()); } catch (SecurityException ignored) {}
    }

    // ---------- home-screen widgets (WidgetUi) ----------
    static int widgetCount(Context c) { return WidgetUi.count(c); }

    static void updateWidgets(Context c, JSONObject d, State st, long now) { WidgetUi.update(c, d, st, now); }

    // ---------- wake up at the next change ----------
    /** at: the moment the shown state changes (0 = none). Separate from the 15-minute check so neither cancels the other. */
    static void scheduleChange(Context c, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, PrayerReceiver.class).setAction(ACTION);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7006, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (at <= 0) { am.cancel(pi); return; }
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms())
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, openApp(c)), pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); } catch (Exception ignored) { }
        }
    }

    /** (بعد ١٧٧، دراسة المرحلة ٢) الصحيان كل ١٥ دقيقة كان RTC_WAKEUP، فبيصحّي الموبايل ~٩٦ مرة في اليوم والشاشة مقفولة.
     *  العدّاد في الإشعار والودجت Chronometer بيعدّ لوحده، وتغيير الحالة (أذان/إقامة/شروق) ليه منبّه setAlarmClock لوحده
     *  (scheduleChange)، والأذان والإقامة والأذكار والإشعارات كل واحد ليه منبّهه — فالـ١٥ دقيقة دي شبكة أمان بس. دلوقتي RTC
     *  من غير صحيان (نفس الـPendingIntent فبيحل محل القديم): والموبايل نايم بييجي أول ما يصحى.
     *  المرجع: AlarmManager.java (AOSP) — RTC: «This alarm does not wake the device up; if it goes off while the device is
     *  asleep, it will not be delivered until the next time the device wakes up.» وsetWindow من أندرويد ١٢: أي نافذة أقل من
     *  ١٠ دقايق ممكن تتمدّ لـ١٠، وده مقبول هنا لأنها شبكة أمان. */
    static void scheduleTick(Context c, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, PrayerReceiver.class).setAction(ACTION);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7002, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        try { am.setWindow(AlarmManager.RTC, at, 60000L, pi); }
        catch (Exception e) { schedule(c, at); }
    }

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) «تنبيه صوتي بالوقت المتبقي» ليه منبّه لوحده (٠ = إلغاء). كان راكب على صحيان كل ١٥ دقيقة: بيتجدول
     *  بس لما يبقى فاضل عليه أقل من ربع ساعة. ولما الصحيان ده بقى من غير ما يصحّي الموبايل (scheduleTick) كان بيفوت والشاشة مقفولة.
     *  نفس نوع المنبّه اللي كان له في ١٦٨ (setExactAndAllowWhileIdle)، وdueSpeech بيمنع إنه يتقال مرتين. */
    static void scheduleSpeak(Context c, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, PrayerReceiver.class).setAction(ACTION);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7008, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (at <= 0) { am.cancel(pi); return; }
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            am.set(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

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
