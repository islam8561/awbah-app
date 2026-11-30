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
    static AwbahNativePlugin INST;

    @Override
    public void load() { INST = this; }

    /** a button of the media notification was pressed: tell the page */
    static void emit(String a) {
        AwbahNativePlugin p = INST;
        if (p == null) return;
        JSObject o = new JSObject();
        o.put("a", a);
        p.notifyListeners("media", o);
    }

    /** title / artist / state of the player, for the media notification */
    @PluginMethod
    public void media(PluginCall call) {
        MediaService.push(getContext(), call.getString("title", ""), call.getString("artist", ""),
            Boolean.TRUE.equals(call.getBoolean("playing", false)));
        call.resolve();
    }

    /** nothing is loaded any more: remove the media notification */
    @PluginMethod
    public void mediaStop(PluginCall call) {
        MediaService.halt();
        call.resolve();
    }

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

    /** «جرّب الأذان بعد دقيقة» in the prayer settings: the real adhan path, on a timer, without touching the times */
    @PluginMethod
    public void testAdhan(PluginCall call) {
        PrayerCore.testAdhan(getContext(), call.getInt("sec", 60));
        call.resolve();
    }

    /** the last adhan line, shown quietly under the test button: when it started and why it stopped */
    @PluginMethod
    public void adhanLog(PluginCall call) {
        JSObject r = new JSObject();
        r.put("log", PrayerCore.adhanLog(getContext()));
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
