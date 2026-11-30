package com.awbah.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AwbahNativePlugin.class);
        super.onCreate(savedInstanceState);
        // The phone's "font size" setting used to enlarge every letter of the web view on its own,
        // which pushed the Madina mushaf lines (laid out for an exact size) past the screen edges.
        // The app has its own size setting instead (and starts from the phone's size: see fontScale()).
        try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception ignored) {}
    }

    // while the app is on screen the page plays the adhan itself; when it goes away the app plays it (AdhanService)
    @Override public void onResume() { super.onResume(); PrayerCore.setForeground(true); }
    @Override public void onPause() { PrayerCore.setForeground(false); super.onPause(); }
}
