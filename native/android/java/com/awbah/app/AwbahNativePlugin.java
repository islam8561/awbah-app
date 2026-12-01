package com.awbah.app;

import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;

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

    /** who is playing the adhan right now, and whether a call is running. The page asks this before it plays,
     *  so the phone's own adhan and the page's never sound together; and it watches it so a call ends both. */
    @PluginMethod
    public void adhanState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("playing", AdhanService.playing);
        r.put("at", AdhanService.playingAt);
        r.put("call", AdhanService.inCall(getContext()));
        r.put("duck", PrayerCore.adhanDuck);
        call.resolve(r);
    }

    /** the «إيقاف الأذان» button in the page stops the phone's adhan too, not only the page's own sound */
    @PluginMethod
    public void adhanStop(PluginCall call) {
        try {
            getContext().startService(new Intent(getContext(), AdhanService.class).setAction(AdhanService.A_STOP));
        } catch (Exception ignored) { }
        PrayerCore.adhanFocus(getContext(), false);
        call.resolve();
    }

    /** the page played the adhan: mark the prayer time so a late alarm stays silent */
    @PluginMethod
    public void adhanMark(PluginCall call) {
        long at = call.getLong("at", 0L);
        if (at > 0) PrayerCore.markAdhanAt(getContext(), at);
        // the page plays this adhan itself: hold audio focus so a notification's sound lowers it
        // (and its end restores it), exactly like the service's own playback
        PrayerCore.adhanFocus(getContext(), true);
        call.resolve();
    }

    /** the page's adhan ended or was stopped: give the audio focus back */
    @PluginMethod
    public void adhanRelease(PluginCall call) {
        PrayerCore.adhanFocus(getContext(), false);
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
