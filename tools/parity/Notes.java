package com.awbah.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.TimeZone;

/** (اختبار بس) {data, now, to, tz, step} ← البيانات زي ما اتحفظت يوم المزامنة، وnow بعدها بأيام: extend ثم events — بيناديه tools/notes-parity.js.
 *  step: بيمشي من now لـto خطوة خطوة، وفي كل خطوة بيبدأ من البيانات المحفوظة نفسها زي ما الموبايل بيعمل كل ما منبّه يرن */
public class Notes {
    public static void main(String[] a) throws Exception {
        JSONObject in = new JSONObject(new String(Files.readAllBytes(Paths.get(a[0])), "UTF-8"));
        TimeZone z = TimeZone.getTimeZone(in.getString("tz"));
        JSONObject d = in.getJSONObject("data");
        long now = in.getLong("now"), to = in.getLong("to"), step = in.optLong("step", to - now);
        String raw = d.toString();
        JSONArray out = new JSONArray();
        for (long t = now; t < to; t += step) {
            JSONObject x = new JSONObject(raw);
            PrayerCalc.repair(x, z);   // زي PrayerCore.load
            PrayerCalc.extend(x, t, z);
            for (PrayerNotes.Ev e : PrayerNotes.events(x, t == now ? now + 5000 : t, Math.min(to, t + step), z))
                out.put(new JSONObject().put("at", e.at).put("title", e.title).put("body", e.body).put("ch", e.ch).put("go", e.go));
        }
        Files.write(Paths.get(a[1]), out.toString().getBytes("UTF-8"));
    }
}
