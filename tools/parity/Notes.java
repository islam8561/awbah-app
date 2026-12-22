package com.awbah.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.TimeZone;

/** (اختبار بس) {data, now, to, tz} ← البيانات زي ما اتحفظت يوم المزامنة، وnow بعدها بأيام: extend ثم events — بيناديه tools/notes-parity.js */
public class Notes {
    public static void main(String[] a) throws Exception {
        JSONObject in = new JSONObject(new String(Files.readAllBytes(Paths.get(a[0])), "UTF-8"));
        TimeZone z = TimeZone.getTimeZone(in.getString("tz"));
        JSONObject d = in.getJSONObject("data");
        long now = in.getLong("now");
        PrayerCalc.repair(d, z);   // زي PrayerCore.load
        PrayerCalc.extend(d, now, z);
        JSONArray out = new JSONArray();
        for (PrayerNotes.Ev e : PrayerNotes.events(d, now + 5000, in.getLong("to"), z))
            out.put(new JSONObject().put("at", e.at).put("title", e.title).put("body", e.body).put("ch", e.ch).put("go", e.go));
        Files.write(Paths.get(a[1]), out.toString().getBytes("UTF-8"));
    }
}
