package com.awbah.app;

import android.app.Application;
import java.util.List;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import static org.junit.Assert.*;

@RunWith(RobolectricTestRunner.class)
@Config(application=Application.class, sdk=34, instrumentedPackages={"com.awbah.app"})
public class SeasonTest {
    @Test public void upgradeIgnoresOnlyRetiredCalendarRemindersBeforeFirstSync() throws Exception {
        JSONArray fx = new JSONArray();
        for (String key : new String[]{"h1_1","h3_12","h7_27","h1_10"}) {
            fx.put(new JSONObject().put("id","al-rm_oc_"+key).put("go","occasions").put("at",1234L));
        }
        fx.put(new JSONObject().put("id","al-mine").put("at",1235L));
        JSONObject d = new JSONObject().put("rx",new JSONObject().put("fx",fx));
        List<PrayerNotes.Ev> alerts = PrayerNotes.events(d,1000L,2000L,TimeZone.getTimeZone("UTC"));
        assertEquals(2,alerts.size());
        assertEquals("al-rm_oc_h1_10",alerts.get(0).id);
        assertEquals("al-mine",alerts.get(1).id);
    }
}
