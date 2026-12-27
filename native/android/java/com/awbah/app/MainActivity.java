package com.awbah.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    static volatile String go = null;

    private void catchGo(android.content.Intent i) {
        if (i == null) return;
        String g = i.getStringExtra(WidgetUi.GO);
        if (g != null && !g.isEmpty()) { go = g; i.removeExtra(WidgetUi.GO); }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AwbahNativePlugin.class);
        registerPlugin(AwbahHear.class);
        super.onCreate(savedInstanceState);
        // a widget shortcut (الأذكار / المصحف / المواقيت) opens the app on that page: the page asks for it (AwbahNativePlugin.takeGo)
        catchGo(getIntent());
        addOnNewIntentListener(this::catchGo);
        // The phone's "font size" setting used to enlarge every letter of the web view on its own,
        // which pushed the Madina mushaf lines (laid out for an exact size) past the screen edges.
        // The app has its own size setting instead (and starts from the phone's size: see fontScale()).
        try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception ignored) {}
        fixBarsBeforeAndroid15();
    }

    // Android 15+ draws the app under the status bar and the button bar, and the SystemBars plugin
    // leaves room for them: that stays as it is.
    // (بعد ١٧٨، اقتراح Play Console: setStatusBarColor/setNavigationBarColor متوقّفين من أندرويد ١٥)
    // Android 14 وأقدم: بدل ما نلوّن الشريطين بالطريقة القديمة ونشيل مستمع الـinsets بتاع الإضافة، بنعمل اللي جوجل
    // بتنصح بيه: androidx EdgeToEdge.enable، فالتطبيق بيترسم تحت الشريطين زي أندرويد ١٥ بالظبط، ومستمع SystemBars
    // بيسيب مكانهم (padding أو --safe-area-inset-*). الشريط الملزّق القديم («شريط أخضر فوق الصفحة») كان لأن الـpadding
    // بيتحسب والنظام نفسه مزحزح التطبيق؛ مع EdgeToEdge النظام ما بيزحزحش، فالـpadding هو المكان الوحيد.
    private void fixBarsBeforeAndroid15() {
        if (android.os.Build.VERSION.SDK_INT >= 35) return;
        try {
            int green = 0xFF0F3D2E;
            androidx.activity.EdgeToEdge.enable(this,
                androidx.activity.SystemBarStyle.dark(green), androidx.activity.SystemBarStyle.dark(green));
            androidx.core.view.ViewCompat.requestApplyInsets(getWindow().getDecorView());
        } catch (Exception ignored) {}
    }

    // (16 Dec) the full-screen tasbeeh counts with the volume buttons: only while the page turns it on
    // (AwbahNativePlugin.volKeys), and both the press and the release are eaten so the volume stays as it is.
    static volatile boolean volCount = false;
    @Override
    public boolean dispatchKeyEvent(android.view.KeyEvent e) {
        int k = e.getKeyCode();
        if (volCount && (k == android.view.KeyEvent.KEYCODE_VOLUME_UP || k == android.view.KeyEvent.KEYCODE_VOLUME_DOWN)) {
            if (e.getAction() == android.view.KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0)
                AwbahNativePlugin.emitKey(k == android.view.KeyEvent.KEYCODE_VOLUME_UP ? "up" : "down");
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    // while the app is on screen the page plays the adhan itself; when it goes away the app plays it (AdhanService)
    @Override public void onResume() { super.onResume(); PrayerCore.setForeground(true); }
    @Override public void onPause() {
        try { PrayerNotes.seen(this, System.currentTimeMillis()); } catch (Exception ignored) { }   // اللي وقته عدّى ظهر جوّه التطبيق
        PrayerCore.setForeground(false);
        super.onPause();
    }
    // leaving the app (or closing it) never keeps the volume buttons caught
    @Override public void onStop() { volCount = false; super.onStop(); }
}
