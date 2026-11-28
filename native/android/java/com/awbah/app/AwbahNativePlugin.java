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
}
