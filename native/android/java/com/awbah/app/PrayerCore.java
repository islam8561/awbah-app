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
    private static final int GOLD = 0xFFE9C46A, CREAM = 0xFFF4EBD4, DIM = 0xB3F4EBD4;
    // «ورق» look: brown ink on cream by day, cream ink on near-black paper after dark
    private static final int P_TITLE_D = 0xFFA8752C, P_TIME_D = 0xFF43301C, P_NAME_D = 0xB38A7355, P_CITY_D = 0x999A8464;
    private static final int P_TITLE_N = 0xFFD9B06A, P_TIME_N = 0xFFF0E4CC, P_NAME_N = 0xB3F0E4CC, P_CITY_N = 0x99F0E4CC;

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
                // (build 100) between the end of Fajr's iqama and sunrise, the next time is الشروق (Fajr's time ends there), not الظهر
                long sr = sunriseBetween(d, now, t);
                if (sr > 0) {
                    st.name = "الشروق"; st.target = sr; st.nextChange = sr;
                    st.title = "الشروق " + sunriseLabel(d, sr); st.label = "متبقٍّ على الشروق";
                    return st;
                }
                st.name = n; st.target = t; st.nextChange = t;
                st.title = n + " " + e.optString("s"); st.label = "متبقٍّ على أذان " + n;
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
    static void refresh(Context c, BroadcastReceiver.PendingResult done) {
        JSONObject d = load(c);
        long now = System.currentTimeMillis();
        State st = state(d, now);
        try { notifyNext(c, d, st); } catch (Exception ignored) {}
        try { updateWidgets(c, d, st, now); } catch (Exception ignored) {}
        try { adhanIfDue(c, d, now); } catch (Exception ignored) {}
        try { scheduleAdhanAlarm(c, d, now); } catch (Exception ignored) {}
        try { scheduleDhikr(c, d, now); } catch (Exception ignored) {}
        try { scheduleAzkar(c, d, now); } catch (Exception ignored) {}
        // wake exactly when the state changes: the old +1000 left the countdown running past zero («−٠٠:٠٣»),
        // and at least every 15 minutes, so a delayed alarm can never leave a stale countdown on screen
        long next = st.nextChange > now ? st.nextChange : now + 6 * 3600 * 1000L;
        boolean watching = (d != null && d.optBoolean("on", false)) || widgetCount(c) > 0;
        if (watching && next > now + 15 * 60000L) next = now + 15 * 60000L;
        long sp = nextSpeak(d, now + 1000);
        if (sp > 0 && sp < next) next = sp;
        long mu = muteUntil(c);
        if (mu > now && mu < next) next = mu + 1000;
        schedule(c, next);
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
        if (d == null || !d.optBoolean("adhan", true) || ev == null) { am.cancel(pi); return; }
        for (int k = 0; k < ev.length(); k++) {
            JSONObject e = ev.optJSONObject(k);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t <= now + 1000 || e.optInt("v", 1) == 0) continue;
            boolean fajr = "fajr".equals(e.optString("k", ""));
            String voice = fajr ? d.optString("fvoice", "fajr-makkah") : d.optString("voice", "abdulbasit");
            if (voice == null || voice.isEmpty()) voice = fajr ? "fajr-makkah" : "abdulbasit";
            Intent x = new Intent(c, AdhanService.class)
                .putExtra("file", voice).putExtra("name", e.optString("n", "")).putExtra("at", t).putExtra("fajr", fajr);
            PendingIntent px = Build.VERSION.SDK_INT >= 26
                ? PendingIntent.getForegroundService(c, 7405, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
                : PendingIntent.getService(c, 7405, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, openApp(c)), px); } catch (Exception ignored) { }
            return;
        }
        am.cancel(pi);
    }

    /** at the adhan time: play the chosen voice (AdhanService) unless the page is showing and plays it itself */
    static void adhanIfDue(Context c, JSONObject d, long now) {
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
            if (foreground) return;                                  // the page is on screen: it plays it
            String k = e.optString("k", "");
            boolean fajr = "fajr".equals(k);
            String voice = fajr ? d.optString("fvoice", "fajr-makkah") : d.optString("voice", "abdulbasit");
            if (voice == null || voice.isEmpty()) voice = fajr ? "fajr-makkah" : "abdulbasit";
            AdhanService.play(c, voice, e.optString("n", ""), fajr);
            return;
        }
    }

    // ---------- (build 98) the sound of the morning / evening adhkar reminder: one alarm for the next one, straight to AzkarService ----------
    static void scheduleAzkar(Context c, JSONObject d, long from) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        JSONObject az = d == null ? null : d.optJSONObject("azk");
        JSONArray ts = az == null ? null : az.optJSONArray("ts");
        long best = 0; String k = "s";
        if (az != null && az.optBoolean("on", false) && ts != null) for (int i = 0; i < ts.length(); i++) {
            JSONObject e = ts.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t > from + 1000 && (best == 0 || t < best)) { best = t; k = e.optString("k", "s"); }
        }
        Intent x = new Intent(c, AzkarService.class);
        if (best == 0) {
            PendingIntent none = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7413, x, fl) : PendingIntent.getService(c, 7413, x, fl);
            am.cancel(none);
            return;
        }
        x.putExtra("k", k).putExtra("at", best);
        PendingIntent pi = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7413, x, fl) : PendingIntent.getService(c, 7413, x, fl);
        try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(best, openApp(c)), pi); }
        catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, best, pi); } catch (Exception ignored) { }
        }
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
        if (!sig.equals(p.getString("rpSig", "")) || next <= now + 1000) {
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

    static final String ACTION_TEST = "com.awbah.app.ADHAN_TEST";

    /** «جرّب الأذان بعد دقيقة»: the same service and the same voice as a real adhan, on a timer.
     *  It never touches the prayer times or the "already played" mark — it only plays a sound. */
    static void testAdhan(Context c, int sec) {
        JSONObject d = load(c);
        boolean fajr = false;
        if (d != null) {
            JSONArray ev = d.optJSONArray("ev");
            long now = System.currentTimeMillis(), best = 0;
            if (ev != null) for (int i = 0; i < ev.length(); i++) {
                JSONObject e = ev.optJSONObject(i);
                if (e == null) continue;
                long t = e.optLong("t");
                if (t > now && (best == 0 || t < best)) { best = t; fajr = "fajr".equals(e.optString("k", "")); }
            }
        }
        String voice = fajr ? (d == null ? "fajr-makkah" : d.optString("fvoice", "fajr-makkah"))
                            : (d == null ? "abdulbasit" : d.optString("voice", "abdulbasit"));
        if (voice == null || voice.isEmpty()) voice = fajr ? "fajr-makkah" : "abdulbasit";
        String title = fajr ? "أذان تجريبي — صوت أذان الفجر" : "أذان تجريبي — صوت الأذان";
        long at = System.currentTimeMillis() + Math.max(5, sec) * 1000L;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        // setAlarmClock: the alarm type the phone's own clock app uses. It leaves Doze, is not delayed, and the
        // alarm may start a foreground service (exempt from the background-start rule). It goes straight to the
        // service, as AOSP DeskClock does: a receiver hop can be killed between the two steps.
        Intent i = new Intent(c, AdhanService.class)
            .putExtra("file", voice).putExtra("name", "").putExtra("title", title)
            .putExtra("test", true).putExtra("sched", at);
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
    }

    /** start the adhan from anywhere (page, alarm receiver), and never lose it: if the phone refuses to
     *  start a service in the background, the old notification rings instead */
    static void startAdhan(Context c, String file, String name, String title, boolean test, long sched, boolean fajr) {
        Intent i = new Intent(c, AdhanService.class)
            .putExtra("file", file).putExtra("name", name).putExtra("title", title)
            .putExtra("test", test).putExtra("sched", sched).putExtra("fajr", fajr);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception e) {
            adhanFallback(c, name, fajr);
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

    static synchronized void adhanFocus(Context c, boolean on) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (on) {
                if (adhanFocusL != null) return;          // already held: a second adhan keeps the same hold
                adhanDuck = false;
                adhanFocusL = focus -> {
                    if (focus == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK
                        || focus == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) adhanDuck = true;
                    else if (focus == AudioManager.AUDIOFOCUS_GAIN) adhanDuck = false;
                };
                if (Build.VERSION.SDK_INT >= 26) {
                    AudioFocusRequest req = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                        .setOnAudioFocusChangeListener(adhanFocusL)
                        .build();
                    adhanFocusReq = req;
                    am.requestAudioFocus(req);
                } else {
                    am.requestAudioFocus(adhanFocusL, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN);
                }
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
                .setContentText("اضغط لإيقافه")
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setContentIntent(openApp(c));
            NotificationManagerCompat.from(c).notify(7003, b.build());
        } catch (Exception ignored) { }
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
        if (silentMode(app) || muted(app)) { if (done != null) try { done.finish(); } catch (Exception ignored) { } return; }
        final Handler h = new Handler(Looper.getMainLooper());
        final boolean[] over = {false};
        final Runnable finish = () -> {
            if (over[0]) return;
            over[0] = true;
            try { if (mp != null) mp.release(); } catch (Exception ignored) {}
            mp = null;
            if (done != null) try { done.finish(); } catch (Exception ignored) {}
        };
        final String[] list = clips == null ? new String[0] : clips.split(",");
        for (String n : list) if (!hasClip(app, n)) { finish.run(); return; }
        if (list.length == 0) { finish.run(); return; }
        h.postDelayed(finish, 9000); // a receiver may not stay awake longer than ~10 s
        final int[] i = {0};
        final Runnable[] next = new Runnable[1];
        next[0] = () -> {
            if (over[0]) return;
            if (i[0] >= list.length) { finish.run(); return; }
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

    /** (build 98) from the adhan until a while after the iqama («dq» minutes, 15 by default) the repeated dhikr keeps quiet:
     *  the phone in a pocket must not speak during the prayer */
    static boolean prayerQuiet(JSONObject d, long now) {
        if (d == null || !d.optBoolean("dqOn", true)) return false;
        int dq = d.optInt("dq", 15);
        JSONArray ev = d.optJSONArray("ev");
        if (ev == null) return false;
        for (int i = 0; i < ev.length(); i++) {
            JSONObject e = ev.optJSONObject(i);
            if (e == null) continue;
            long t = e.optLong("t");
            if (t <= now && now < t + (long) (e.optInt("iq", 0) + dq) * 60000L) return true;
        }
        return false;
    }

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

    // ---------- home-screen widget ----------
    static final int[] NAME_IDS = {R.id.w_n0, R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4, R.id.w_n5};
    static final int[] TIME_IDS = {R.id.w_t0, R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4, R.id.w_t5};

    static int widgetCount(Context c) {
        try {
            return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, PrayerWidget.class)).length;
        } catch (Exception e) { return 0; }
    }

    /** true when the widget should be drawn in its night colours: the app's own mode wins, otherwise the phone's */
    static boolean nightNow(Context c, JSONObject d, long now) {
        String mode = d == null ? "auto" : d.optString("mode", "auto");
        if ("dark".equals(mode)) return true;
        if ("light".equals(mode)) return false;
        if ("time".equals(mode)) {
            JSONArray days = d == null ? null : d.optJSONArray("days");
            if (days != null) {
                long firstFajr = 0, lastMaghrib = 0;
                for (int i = 0; i < days.length(); i++) {
                    JSONObject o = days.optJSONObject(i);
                    JSONArray p = o == null ? null : o.optJSONArray("p");
                    if (p == null || p.length() < 5) continue;
                    JSONArray f = p.optJSONArray(0), m = p.optJSONArray(4);
                    if (f == null || m == null) continue;
                    long fajr = f.optLong(2), maghrib = m.optLong(2);
                    if (firstFajr == 0 || fajr < firstFajr) firstFajr = fajr;
                    if (maghrib > lastMaghrib) lastMaghrib = maghrib;
                    if (now >= fajr && now < maghrib) return false;
                }
                if (firstFajr > 0 && now >= firstFajr && now <= lastMaghrib) return true;
            }
        }
        int m = c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return m == Configuration.UI_MODE_NIGHT_YES;
    }

    static void updateWidgets(Context c, JSONObject d, State st, long now) {
        AppWidgetManager wm = AppWidgetManager.getInstance(c);
        int[] ids = wm.getAppWidgetIds(new ComponentName(c, PrayerWidget.class));
        if (ids == null || ids.length == 0) return;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_prayer);
        v.setOnClickPendingIntent(R.id.w_root, openApp(c));
        boolean paper = d != null && "paper".equals(d.optString("look", ""));
        boolean night = nightNow(c, d, now);
        int bgR = paper ? (night ? R.drawable.widget_bg_paper_night : R.drawable.widget_bg_paper)
                        : (night ? R.drawable.widget_bg_night : R.drawable.widget_bg);
        int cTitle = paper ? (night ? P_TITLE_N : P_TITLE_D) : GOLD;
        int cTime = paper ? (night ? P_TIME_N : P_TIME_D) : CREAM;
        int cName = paper ? (night ? P_NAME_N : P_NAME_D) : DIM;
        int cCity = paper ? (night ? P_CITY_N : P_CITY_D) : DIM;
        v.setInt(R.id.w_root, "setBackgroundResource", bgR);
        v.setTextColor(R.id.w_title, cTitle);
        v.setTextColor(R.id.w_label, cName);
        v.setTextColor(R.id.w_city, cCity);
        v.setTextColor(R.id.w_count, cTime);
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
            v.setTextColor(NAME_IDS[i], next ? cTitle : cName);
            v.setTextColor(TIME_IDS[i], next ? cTitle : cTime);
        }
        wm.updateAppWidget(ids, v);
    }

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
