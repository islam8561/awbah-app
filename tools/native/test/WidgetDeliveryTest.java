package com.awbah.app;

import android.app.Application;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import android.widget.TextView;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.*;
import org.robolectric.shadows.ShadowAppWidgetManager;
import static org.junit.Assert.*;

@RunWith(RobolectricTestRunner.class)
@LooperMode(LooperMode.Mode.PAUSED)
@Config(sdk=31, application=Application.class, instrumentedPackages={"com.awbah.app"},
        shadows={Sim.FgShadow.class, WidgetDeliveryTest.DelayedList.class})
public class WidgetDeliveryTest extends Sim {
    @Implements(AppWidgetManager.class)
    public static class DelayedList extends ShadowAppWidgetManager {
        static RemoteViews delivered;
        static boolean reject;

        @Implementation
        public int[] getAppWidgetIds(ComponentName provider) {
            return new int[0];
        }

        @Implementation
        public void updateAppWidget(int id, RemoteViews views) {
            if (reject) throw new IllegalStateException("Launcher unavailable");
            if (id == 42) delivered = views;
        }

        @Implementation
        public void updateAppWidget(int[] ids, RemoteViews views) {
            for (int id : ids) updateAppWidget(id, views);
        }
    }

    @Test public void helpDistinguishesEmptyDataAndRejectedUpdate() throws Exception {
        String data = read("new_full.json");
        boot(day0(J(data), 0, 30));
        int[] none = new int[0], widget = {42};
        assertEquals("absent", WidgetUi.refreshStatus(app, none, none));
        assertEquals("missing", WidgetUi.refreshStatus(app, widget, none));
        PrayerCore.save(app, data);
        assertEquals("sent", WidgetUi.refreshStatus(app, none, widget));
        DelayedList.reject = true;
        try {
            assertEquals("failed", WidgetUi.refreshStatus(app, widget, none));
            assertEquals("failed", WidgetUi.refreshStatus(app, none, widget));
        } finally {
            DelayedList.reject = false;
        }
    }

    @Test public void updateBeforeWidgetListIsReady() throws Exception {
        String data = read("new_full.json");
        boot(day0(J(data), 0, 30));
        PrayerCore.save(app, data);
        DelayedList.delivered = null;
        new PrayerWidget().onUpdate(app, AppWidgetManager.getInstance(app), new int[]{42});
        assertNotNull("No update for the ID supplied by Android", DelayedList.delivered);
        View view = DelayedList.delivered.apply(app, new FrameLayout(app));
        for (int time : WidgetUi.TIME) {
            TextView cell = view.findViewById(time);
            assertTrue(cell.getText().length() > 0);
        }
    }
}
