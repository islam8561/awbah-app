package com.awbah.app;

import android.app.Application;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.LooperMode;
import static org.junit.Assert.*;

@RunWith(RobolectricTestRunner.class)
@LooperMode(LooperMode.Mode.PAUSED)
@Config(application=Application.class, instrumentedPackages={"com.awbah.app"}, shadows={Sim.FgShadow.class})
public class DailyAdhkarTest extends Sim {
    @Test public void finishingMorningKeepsEveningAndTomorrow() throws Exception {
        boot(day0(J(read("new_rp.json")), 5, 0));
        Calendar local = Calendar.getInstance();
        local.setTimeInMillis(now());
        long morning = now() + 3600000L, evening = now() + 12 * 3600000L;
        local.add(Calendar.DAY_OF_MONTH, 1);
        long tomorrow = local.getTimeInMillis() + 3600000L;
        local.add(Calendar.DAY_OF_MONTH, -1);
        JSONObject az = new JSONObject().put("on", true).put("ts", new JSONArray()
            .put(new JSONObject().put("t", morning).put("k", "s"))
            .put(new JSONObject().put("t", evening).put("k", "m"))
            .put(new JSONObject().put("t", tomorrow).put("k", "s")));
        JSONObject d = new JSONObject().put("azk", az);
        assertTrue(PrayerCore.azEnabled(d, "s"));
        sp().edit().putLong("azLater", now()+1800000L).putString("azLaterKind", "s").apply();
        az.put("doneS", PrayerCalc.key(local));
        assertFalse(PrayerCore.azEnabled(d, "s"));
        assertTrue(PrayerCore.azEnabled(d, "m"));
        PrayerCore.scheduleAzkar(app, d, now());
        assertFalse(sp().contains("azLater"));
        assertTrue(sa.getScheduledAlarms().stream().anyMatch(a -> a.getTriggerAtMs() == evening));
        assertFalse(sa.getScheduledAlarms().stream().anyMatch(a -> a.getTriggerAtMs() == morning));
        az.put("doneM", PrayerCalc.key(local));
        PrayerCore.scheduleAzkar(app, d, now());
        assertTrue(sa.getScheduledAlarms().stream().anyMatch(a -> a.getTriggerAtMs() == tomorrow));
    }
}
