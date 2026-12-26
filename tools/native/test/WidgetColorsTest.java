package com.awbah.app;

import android.app.Application;
import android.app.PendingIntent;
import android.view.View;
import android.widget.FrameLayout;
import static org.robolectric.Shadows.shadowOf;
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
public class WidgetColorsTest extends Sim {
    // Real font metrics are needed for layout: the legacy graphics shadow returned a 35px
    // line for all three rows, regardless of their different font sizes.
    @org.robolectric.annotation.GraphicsMode(org.robolectric.annotation.GraphicsMode.Mode.NATIVE)
    @Config(sdk=34, qualifiers="ar-rEG-mdpi")
    @Test public void compactLayoutKeepsShortcutsOnlyIfTheyFitAndAreEnabled() throws Exception {
        JSONObject d = J(read("new_rp.json"));
        boot(day0(d, 5, 0));
        JSONObject wg = new JSONObject().put("sc", 1);
        d.put("wg", wg);
        FrameLayout host = new FrameLayout(app);
        for (int h : new int[]{140, 200, 90, 140}) {
            View root = WidgetUi.full(app, d, PrayerCore.state(d, now()), now(), 1, h).apply(app, host);
            assertEquals(h == 90 ? View.GONE : View.VISIBLE, root.findViewById(R.id.w_sc).getVisibility());
            if (h == 140) {
                float density = app.getResources().getDisplayMetrics().density;
                root.measure(View.MeasureSpec.makeMeasureSpec(Math.round(340 * density), View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(Math.round(h * density), View.MeasureSpec.EXACTLY));
                android.view.ViewGroup group = (android.view.ViewGroup) root;
                StringBuilder heights = new StringBuilder("height in pixels");
                for (int i=0; i<group.getChildCount(); i++) heights.append(' ').append(group.getChildAt(i).getMeasuredHeight());
                assertTrue(heights.toString(), root.findViewById(R.id.w_cells).getMeasuredHeight() >= 32 * density);
                for (int id : WidgetUi.TIME) assertTrue(heights.toString(), root.findViewById(id).getMeasuredHeight() >= 12 * density);
                assertTrue(heights.toString(), root.findViewById(R.id.w_sc).getMeasuredHeight() > 0);
                assertTrue(heights.toString(), root.findViewById(R.id.w_palette).getMeasuredHeight() > 0);
                for (int id : WidgetUi.SC) assertTrue(root.findViewById(id).hasOnClickListeners());
            }
        }
        wg.put("sc", 0);
        View root = WidgetUi.full(app, d, PrayerCore.state(d, now()), now(), 1, 200).apply(app, host);
        assertEquals(View.GONE, root.findViewById(R.id.w_sc).getVisibility());
    }

    @Test public void paletteShortcutStaysSeparateAndFixedColorDoesNotFollowTheme() throws Exception {
        JSONObject d = J(read("new_rp.json"));
        boot(day0(d, 5, 0));
        d.put("look", "rose");
        JSONObject wg = new JSONObject().put("m", "fixed-blue");
        d.put("wg", wg);
        assertEquals(0xFF2F5FB3, WidgetUi.pal(d, now()).acc);
        assertEquals(0xFF2F5FB3, WidgetUi.pal(d, now() + 12 * HOUR).acc);
        PendingIntent colors = WidgetUi.open(app, "widget-colors");
        for (String go : new String[]{"", "times", "adhkar", "quran"})
            assertNotEquals(colors, WidgetUi.open(app, go));
        View root = WidgetUi.full(app, d, PrayerCore.state(d, now()), now(), 1, 200)
                .apply(app, new FrameLayout(app));
        assertTrue(root.findViewById(R.id.w_palette).hasOnClickListeners());
        assertEquals("widget-colors", shadowOf(colors).getSavedIntent().getStringExtra(WidgetUi.GO));
        wg.put("m", "auto");
        assertEquals(WidgetUi.pal(WidgetUi.phase(d, now()), "rosy").acc, WidgetUi.pal(d, now()).acc);
    }
}
