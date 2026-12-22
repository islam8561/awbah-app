package com.awbah.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * (162) «الذكر في شاشة كاملة»: the reminder's own notification carries this screen as its full-screen intent, so it is still
 * one notification per event (the page decides nothing here). It shows over the lock screen and turns the screen on; on a
 * phone in use Android shows the notification at the top instead. «إغلاق» ends it and stops the sound; «افتح» opens the page.
 * Off by default; the user turns it on in the adhkar settings (PrayerCore data "fsz": "a" adhkar reminder, "all" + repeated dhikr).
 */
public class DhikrActivity extends Activity {
    static final String X_TITLE = "t", X_TEXT = "x", X_GO = "go", X_SVC = "svc";
    private final Handler h = new Handler(Looper.getMainLooper());

    /** the PendingIntent a reminder notification passes to setFullScreenIntent */
    static PendingIntent intent(Context c, int req, String title, String text, String go, String svc) {
        Intent i = new Intent(c, DhikrActivity.class)
            .putExtra(X_TITLE, title).putExtra(X_TEXT, text).putExtra(X_GO, go).putExtra(X_SVC, svc)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** is the full-screen screen wanted for this kind of reminder ("azk" or "dhikr")? */
    static boolean wanted(Context c, String kind) {
        try {
            org.json.JSONObject d = PrayerCore.load(c);
            String f = d == null ? "" : d.optString("fsz", "");
            return "all".equals(f) || ("a".equals(f) && "azk".equals(kind));
        } catch (Exception e) { return false; }
    }

    /** Android 14+: the user can withhold full-screen reminders; older phones always allow them */
    static boolean allowed(Context c) {
        if (Build.VERSION.SDK_INT < 34) return true;
        try {
            NotificationManager m = c.getSystemService(NotificationManager.class);
            return m != null && m.canUseFullScreenIntent();
        } catch (Throwable e) { return false; }
    }

    /** (بعد ١٨٣) الخلفية بلون رأس التطبيق الغامق (THEMES.b في الصفحة)؛ كانت خضرا مع المظهر الوردي. «أوبة» زي ما هي. */
    static int back(org.json.JSONObject d) {
        switch (WidgetUi.hue(d)) {
            case "teal": return 0xFF124A47;
            case "blue": return 0xFF1B2F5A;
            case "rosy": case "rose": return 0xFF6B2741;
            case "sand": return 0xFF4F3A22;
            case "slate": return 0xFF2B3640;
            case "maroon": return 0xFF5A1F24;
            default: return 0xFF0F3D2E;
        }
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        Intent in = getIntent();
        String title = in == null ? null : in.getStringExtra(X_TITLE);
        String text = in == null ? null : in.getStringExtra(X_TEXT);
        final String go = in == null ? "" : in.getStringExtra(X_GO);
        final String svc = in == null ? "" : in.getStringExtra(X_SVC);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        final int back = back(PrayerCore.load(this)), gold = 0xFFD4A950;   // الذهبي القديم B8912A كان ٤٫١ على الأخضر و٣٫٤ على الزمردي
        root.setBackgroundColor(back);
        int p = dp(28);
        root.setPadding(p, p, p, p);
        root.setLayoutDirection(android.view.View.LAYOUT_DIRECTION_RTL);

        TextView brand = new TextView(this);
        brand.setText("أوبة");
        brand.setTextColor(gold);
        brand.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        brand.setGravity(Gravity.CENTER);
        root.addView(brand);

        TextView tt = new TextView(this);
        tt.setText(title == null || title.isEmpty() ? "ذكر" : title);
        tt.setTextColor(Color.WHITE);
        tt.setTextSize(TypedValue.COMPLEX_UNIT_SP, 30);
        tt.setTypeface(Typeface.DEFAULT_BOLD);
        tt.setGravity(Gravity.CENTER);
        tt.setPadding(0, dp(18), 0, dp(10));
        root.addView(tt);

        if (text != null && !text.isEmpty()) {
            TextView tx = new TextView(this);
            tx.setText(text);
            tx.setTextColor(0xFFE8E2CF);
            tx.setTextSize(TypedValue.COMPLEX_UNIT_SP, 19);
            tx.setGravity(Gravity.CENTER);
            tx.setLineSpacing(0, 1.3f);
            root.addView(tx);
        }

        Button open = btn("افتح", gold, back);
        open.setOnClickListener(v -> {
            Intent o = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            if (go != null && !go.isEmpty()) o.putExtra(WidgetUi.GO, go);
            try {
                KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
                if (km != null && Build.VERSION.SDK_INT >= 26 && km.isKeyguardLocked()) km.requestDismissKeyguard(this, null);
            } catch (Exception ignored) { }
            startActivity(o);
            finish();
        });
        Button close = btn("إغلاق", 0x00000000, Color.WHITE);
        close.setOnClickListener(v -> { stopSound(svc); finish(); });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(56));
        lp.topMargin = dp(32);
        root.addView(open, lp);
        LinearLayout.LayoutParams lp2 = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(56));
        lp2.topMargin = dp(12);
        root.addView(close, lp2);
        setContentView(root);
        // the screen never stays on forever: it closes by itself after two minutes (the notification stays in the shade)
        h.postDelayed(this::finish, 120000L);
    }

    private void stopSound(String svc) {
        try {
            if ("azk".equals(svc)) startService(new Intent(this, AzkarService.class).setAction(AzkarService.A_STOP));
            else if ("dhikr".equals(svc)) DhikrService.stopNow();
        } catch (Exception ignored) { }
    }

    private Button btn(String t, int bg, int fg) {
        Button b = new Button(this);
        b.setText(t);
        b.setAllCaps(false);
        b.setTextColor(fg);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        GradientDrawable d = new GradientDrawable();
        d.setCornerRadius(dp(14));
        d.setColor(bg);
        if (bg == 0) d.setStroke(dp(2), 0x80FFFFFF);
        b.setBackground(d);
        return b;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    @Override protected void onDestroy() { h.removeCallbacksAndMessages(null); super.onDestroy(); }
}
