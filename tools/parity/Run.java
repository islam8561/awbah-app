package com.awbah.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.TimeZone;

/** (اختبار بس، مش جوّه التطبيق) بيقرا {data, nows:[...], tz} ويطبع لكل now نسخة d بعد PrayerCalc.extend — بيناديه tools/calc-parity.js */
public class Run {
    public static void main(String[] a) throws Exception {
        JSONObject in = new JSONObject(new String(Files.readAllBytes(Paths.get(a[0])), "UTF-8"));
        TimeZone z = TimeZone.getTimeZone(in.getString("tz"));
        JSONArray nows = in.getJSONArray("nows"), out = new JSONArray();
        for (int i = 0; i < nows.length(); i++) {
            JSONObject d = new JSONObject(in.getJSONObject("data").toString());
            PrayerCalc.repair(d, z);   // زي PrayerCore.load
            PrayerCalc.extend(d, nows.getLong(i), z);
            out.put(d);
        }
        Files.write(Paths.get(a[1]), out.toString().getBytes("UTF-8"));
    }
}
