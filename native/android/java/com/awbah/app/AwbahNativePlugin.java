package com.awbah.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Bridge from the web app: it hands over the next days' prayer times; the widget and the
 *  persistent notification are then kept up to date natively, even when the app is closed. */
@CapacitorPlugin(name = "AwbahNative")
public class AwbahNativePlugin extends Plugin {
    @PluginMethod
    public void sync(PluginCall call) {
        String data = call.getString("data");
        if (data == null) { call.reject("no data"); return; }
        PrayerCore.save(getContext(), data);
        PrayerCore.refresh(getContext());
        JSObject r = new JSObject();
        r.put("widgets", PrayerCore.widgetCount(getContext()));
        call.resolve(r);
    }

    /** the phone's font-size setting in percent (100 = normal), so the app can start at a matching size */
    @PluginMethod
    public void fontScale(PluginCall call) {
        JSObject r = new JSObject();
        r.put("pct", (int) Math.round(getContext().getResources().getConfiguration().fontScale * 100));
        call.resolve(r);
    }

    /** "listen to a sample" button in the settings */
    @PluginMethod
    public void say(PluginCall call) {
        String clips = call.getString("clips");
        if (clips == null || clips.isEmpty()) { call.reject("no clips"); return; }
        PrayerCore.speak(getContext(), clips, null);
        call.resolve();
    }
}
