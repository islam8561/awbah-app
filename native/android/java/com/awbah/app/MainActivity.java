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
        safeReplies();
        super.onCreate(savedInstanceState);
        // a widget shortcut (الأذكار / المصحف / المواقيت) opens the app on that page: the page asks for it (AwbahNativePlugin.takeGo)
        catchGo(getIntent());
        addOnNewIntentListener(this::catchGo);
        // The phone's "font size" setting used to enlarge every letter of the web view on its own,
        // which pushed the Madina mushaf lines (laid out for an exact size) past the screen edges.
        // The app has its own size setting instead (and starts from the phone's size: see fontScale()).
        try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception ignored) {}
        watchPage();
        fixBarsBeforeAndroid15();
    }

    // (٣١ ديسمبر ٢٠٢٦) عملية عرض الصفحة (WebView renderer) ممكن تموت لوحدها: أندرويد قفلها عشان الذاكرة قليلة، أو وقعت. ولو التطبيق
    // ما قالش «اتعاملت»، الـWebView نفسه بيقفل التطبيق كله (Chromium: aw_browser_terminator.cc)، ومعاه الأذان والذكر والإقامة لأنهم في نفس العملية.
    // الصفحة الميتة ما بتتصلحش ولازم تتشال (WebViewClient.onRenderProcessGone). قدام المستخدم: واحدة جديدة مكانها على طول.
    // وفي الخلفية: نشيلها ونستنى لحد ما يرجع، عشان ما نحمّلش الصفحة تاني والذاكرة أصلًا قليلة. ولو ماتت ٤ مرات في دقيقة نقفل الشاشة بدل ما نلفّ في دايرة.
    private boolean dead = false;
    private static final long[] GONE = new long[3];
    private void watchPage() {
        try {
            getBridge().addWebViewListener(new com.getcapacitor.WebViewListener() {
                @Override public boolean onRenderProcessGone(android.webkit.WebView v, android.webkit.RenderProcessGoneDetail d) { return pageGone(v); }
            });
        } catch (Exception ignored) {}
    }
    private boolean pageGone(android.webkit.WebView v) {
        dead = true;
        volCount = false;
        android.util.Log.w("awbah", "page process gone");
        try { MediaService.halt(); } catch (Exception ignored) {}      // التلاوة كانت طالعة من الصفحة: إشعارها ما يفضلش لوحده
        try {
            if (v.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) v.getParent()).removeView(v);
            v.destroy();
        } catch (Exception ignored) {}
        if (getLifecycle().getCurrentState().isAtLeast(androidx.lifecycle.Lifecycle.State.STARTED)) freshPage();
        return true;
    }
    private void freshPage() {
        long now = android.os.SystemClock.elapsedRealtime();
        boolean loop = GONE[0] > 0 && now - GONE[0] < 60000L;
        GONE[0] = GONE[1]; GONE[1] = GONE[2]; GONE[2] = now;
        if (loop) finish(); else recreate();
    }
    @Override public void onStart() { super.onStart(); if (dead) freshPage(); }

    // (١ يناير ٢٠٢٧) مكوّن العرض من ٨٣ لـ١٠٩ فيه عيب: لو التطبيق رد على صفحة ماتت أو بتعيد التحميل في نفس اللحظة، المكوّن نفسه بيقع ومعاه
    // التطبيق كله والأذان (JsReplyProxy.postMessage بيستخدم مؤشر فاضي، وجوجل صلّحته في ١١٠). اتشاف على أندرويد ١١ و١٢ و١٣ الوهميين في ٢٠٠.
    // فبنرد عليه بالطريق القديم بتاع Capacitor (useLegacyBridge)، وهو هو اللي شغال على الأقدم من ٨٣. من ١١٠ وطالع ما اتغيّرش حاجة.
    // الرقم من اسم المتصفح نفسه مش من رقم الحزمة: مكوّن هواوي رقمه مختلف. ونسخة الإعدادات بيكتبها native/addperm.js من capacitor.config.json بالحرف.
    static boolean badReplies(String ua) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/(\\d{1,4})\\.").matcher(ua == null ? "" : ua);
        if (!m.find()) return false;
        int v = Integer.parseInt(m.group(1));
        return v >= 83 && v < 110;
    }
    private void safeReplies() {
        try {
            if (!badReplies(android.webkit.WebSettings.getDefaultUserAgent(this))) return;
            com.getcapacitor.CapConfig c = com.getcapacitor.CapConfig.loadFromAssets(this, "bridge83");
            if (c.isUsingLegacyBridge()) config = c;      // الملف ناقص أو ما اتقراش: نسيب إعدادات Capacitor العادية
        } catch (Exception ignored) {}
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
