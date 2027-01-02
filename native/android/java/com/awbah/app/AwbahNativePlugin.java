package com.awbah.app;

import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

/** Bridge from the web app: it hands over the next days' prayer times; the widget and the
 *  persistent notification are then kept up to date natively, even when the app is closed. */
@CapacitorPlugin(name = "AwbahNative")
public class AwbahNativePlugin extends Plugin {
    static AwbahNativePlugin INST;

    @Override
    public void load() {
        INST = this;
        // (1.1.1) فرق توقيت الهاتف للصفحة من أول سطر فيها. load() بتتنادى قبل ما الصفحة تتحمّل (Bridge: registerAllPlugins ثم loadWebView)
        try { getBridge().getWebView().addJavascriptInterface(new PageClock(), "AwbahClock"); } catch (Exception ignored) { }
    }

    /** (مراجعة ٢٢ ديسمبر ٢٠٢٦) الشاشة اتقفلت: المرجع الثابت كان بيمسك الصفحة القديمة كلها في الذاكرة لحد ما واحدة جديدة تتفتح */
    @Override
    protected void handleOnDestroy() { if (INST == this) INST = null; super.handleOnDestroy(); }

    // Never use the full address, street, house number, POI or a plus code as the area label.
    static String areaLabel(android.location.Address a) {
        if (a == null) return "";
        java.util.LinkedHashSet<String> names = new java.util.LinkedHashSet<>();
        for (String part : new String[]{a.getSubLocality(), a.getLocality(), a.getSubAdminArea(), a.getAdminArea()}) {
            if (part == null) continue;
            String v = part.trim();
            if (v.isEmpty() || v.length() > 48 || v.contains("+") || v.contains("\n")) continue;
            names.add(v);
            if (names.size() == 3) break;
        }
        return android.text.TextUtils.join("، ", names);
    }

    @PluginMethod
    public void areaName(PluginCall call) {
        Double lat = call.getDouble("lat"), lng = call.getDouble("lng");
        if (lat == null || lng == null || !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) {
            call.resolve();
            return;
        }
        Context app = getContext().getApplicationContext();
        // The bridge and the prayer schedule never wait on the system's geocoding provider.
        new Thread(() -> {
            JSObject result = new JSObject();
            try {
                if (android.location.Geocoder.isPresent()) {
                    android.location.Geocoder geo = new android.location.Geocoder(app, new java.util.Locale("ar"));
                    java.util.List<android.location.Address> rows = geo.getFromLocation(lat, lng, 5);
                    if (rows != null && !rows.isEmpty()) {
                        result.put("name", areaLabel(rows.get(0)));
                        // Pass only locality and administrative names. No street, POI or house number.
                        org.json.JSONArray areas = new org.json.JSONArray();
                        for (android.location.Address row : rows) {
                            String label = areaLabel(row);
                            if (!label.isEmpty()) areas.put(label);
                        }
                        result.put("areas", areas);
                    }
                }
            } catch (Exception unavailable) { /* Offline or no provider: keep the city from the device's list. */ }
            call.resolve(result);
        }, "awbah-area").start();
    }

    /** a button of the media notification was pressed: tell the page */
    static void emit(String a) { emit(a, 0); }

    static void emit(String a, long ms) {
        AwbahNativePlugin p = INST;
        if (p == null) return;
        JSObject o = new JSObject();
        o.put("a", a);
        if (ms > 0) o.put("ms", ms);
        p.notifyListeners("media", o);
    }

    /** a volume button was pressed while the full-screen tasbeeh counts with them (MainActivity.volCount) */
    static void emitKey(String k) {
        AwbahNativePlugin p = INST;
        if (p == null) return;
        JSObject o = new JSObject();
        o.put("k", k);
        p.notifyListeners("volkey", o);
    }

    /** (16 Dec) the full-screen tasbeeh: on = count with the volume buttons */
    @PluginMethod
    public void volKeys(PluginCall call) {
        MainActivity.volCount = Boolean.TRUE.equals(call.getBoolean("on", false));
        call.resolve();
    }

    /** (16 Dec) «شاشة داكنة» in the tasbeeh: lowest brightness for this window only; off gives the phone's own back */
    @PluginMethod
    public void dim(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            try {
                android.view.WindowManager.LayoutParams lp = getActivity().getWindow().getAttributes();
                lp.screenBrightness = on ? 0.01f : android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
                getActivity().getWindow().setAttributes(lp);
            } catch (Exception ignored) { }
        });
        call.resolve();
    }

    /** (27 Dec) «حفظ الصورة» of the weekly harvest: into the phone's gallery (Pictures/أوبة). Android 10+ needs no permission for a
     *  picture the app itself makes; older phones would need one, so there the page falls back to the share sheet. */
    @PluginMethod
    public void savePic(PluginCall call) {
        final String data = call.getString("data"), name = call.getString("name", "awbah.jpg");
        if (android.os.Build.VERSION.SDK_INT < 29 || data == null) { call.reject("unsupported"); return; }
        final Context c = getContext().getApplicationContext();
        new Thread(() -> {
            android.content.ContentResolver cr = c.getContentResolver();
            android.net.Uri u = null;
            try {
                byte[] b = android.util.Base64.decode(data, android.util.Base64.DEFAULT);
                android.content.ContentValues v = new android.content.ContentValues();
                v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, name);
                v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                v.put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/أوبة");
                v.put(android.provider.MediaStore.Images.Media.IS_PENDING, 1);
                u = cr.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                if (u == null) throw new java.io.IOException("insert");
                try (java.io.OutputStream o = cr.openOutputStream(u)) {
                    if (o == null) throw new java.io.IOException("open");
                    o.write(b);
                }
                v.clear();
                v.put(android.provider.MediaStore.Images.Media.IS_PENDING, 0);
                cr.update(u, v, null, null);
                call.resolve();
            } catch (Exception e) {
                if (u != null) try { cr.delete(u, null, null); } catch (Exception ignored) { }
                call.reject("save");
            }
        }).start();
    }

    /** (build 98) «إسكات ٣٠ دقيقة» from inside the app: min = 0 cancels it */
    @PluginMethod
    public void mute(PluginCall call) {
        int min = call.getInt("min", 30);
        PrayerCore.setMute(getContext(), min > 0 ? System.currentTimeMillis() + min * 60000L : 0);
        if (min > 0) PrayerCore.hush(getContext());
        PrayerCore.refresh(getContext());
        JSObject r = new JSObject();
        r.put("muteUntil", PrayerCore.muteUntil(getContext()));
        call.resolve(r);
    }

    /** (build 104) every Android version: the status bar and the button bar match the page under them
     *  (the look, the accent colour, day/night) with dark or light icons so they stay readable.
     *  Android 14 and older: the bars are coloured here. Android 15+: the page itself is drawn under the bars,
     *  so only the icons are switched (a light look such as «ورق» needs dark icons). */
    static int barTop = 0xFF0F3D2E, barBottom = 0xFF0F3D2E, barPage = 0xFF0F3D2E;
    static androidx.activity.SystemBarStyle barStyle(int c) {
        return androidx.core.graphics.ColorUtils.calculateLuminance(c) > 0.5
            ? androidx.activity.SystemBarStyle.light(c, 0xFF0F3D2E)
            : androidx.activity.SystemBarStyle.dark(c);
    }

    /** (1.1.1) WebView أقدم من ١٤٠: SystemBars بيسيب مكان الشريطين فاضي (padding على الـDecorView نفسه، مش أبو الـWebView: ١٩٦ لوّنت أبوه
     *  وفضل أبيض)، فكان بيبان أبيض وأيقوناته بيضا على أي أندرويد (اتشاف على ٥ هواتف وهمية، tools/device). فخلفية النافذة بتتلوّن:
     *  فوق بلون الشريط اللي فوق، وتحت بلون شريط الأزرار.
     *  (٢ يناير ٢٠٢٧، فيديو إسلام على ٢٠٠) WebView ١٤٠ وأحدث مغطّي النافذة كلها، بس لما ترجع للتطبيق بياخد لحظة على ما يترسم، فالخلفية دي هي اللي
     *  بتبان: كانت نصها أزرق ونصها فاتح. فلون كل شريط بقى في مكانه بالظبط (insets)، والباقي كله لون الصفحة اللي كانت مفتوحة (page من barSync). */
    static class BarFill extends android.graphics.drawable.Drawable {
        final android.graphics.Paint p = new android.graphics.Paint();
        final android.view.View v;
        final int top, bottom, page;
        BarFill(android.view.View v, int top, int bottom, int page) { this.v = v; this.top = top; this.bottom = bottom; this.page = page; }
        @Override public void draw(android.graphics.Canvas c) {
            android.graphics.Rect r = getBounds();
            androidx.core.view.WindowInsetsCompat w = androidx.core.view.ViewCompat.getRootWindowInsets(v);
            androidx.core.graphics.Insets i = w == null ? androidx.core.graphics.Insets.NONE
                : w.getInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars() | androidx.core.view.WindowInsetsCompat.Type.displayCutout());
            int t = Math.max(i.top, v.getPaddingTop()), b = i.bottom > 0 ? i.bottom : v.getPaddingBottom();   // الـpadding اللي تحت ممكن يبقى لوحة المفاتيح
            p.setColor(page); c.drawRect(r, p);
            p.setColor(top); c.drawRect(r.left, r.top, r.right, r.top + t, p);
            p.setColor(bottom); c.drawRect(r.left, r.bottom - b, r.right, r.bottom, p);
        }
        @Override public void setAlpha(int a) { }
        @Override public void setColorFilter(android.graphics.ColorFilter f) { }
        @Override public int getOpacity() { return android.graphics.PixelFormat.OPAQUE; }
    }

    /** DecorView بيصفّر الـpadding بتاعه مع كل setBackground (حتى بتاعة SystemBars)، والـpadding ده هو مكان الساعة: ١٩٧ على أندرويد ١٦
     *  طلّعت عنوان الصفحة فوق الساعة لما الليل غيّر اللون. فبنرجّعه زي ما كان، وبنطلب من النظام يحسبه من جديد. */
    private void fillBars() {
        android.view.View d = getActivity().getWindow().getDecorView();
        android.graphics.drawable.Drawable b = d.getBackground();
        if (b instanceof BarFill && ((BarFill) b).top == barTop && ((BarFill) b).bottom == barBottom && ((BarFill) b).page == barPage) return;
        int l = d.getPaddingLeft(), t = d.getPaddingTop(), r = d.getPaddingRight(), e = d.getPaddingBottom();
        d.setBackground(new BarFill(d, barTop, barBottom, barPage));
        d.setPadding(l, t, r, e);
        androidx.core.view.ViewCompat.requestApplyInsets(d);
        d.post(d::invalidate);      // مقاس الشريطين ممكن يوصل بعد أول رسمة
    }

    /** لفّ الهاتف أو تغيير الفاتح والغامق: SystemBars بيرجّع خلفية النافذة أبيض (setStyle)، فبنلوّنها تاني بعده */
    @Override
    protected void handleOnConfigurationChanged(android.content.res.Configuration c) {
        super.handleOnConfigurationChanged(c);
        new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> { try { fillBars(); } catch (Exception ignored) { } });
    }

    @PluginMethod
    public void bars(PluginCall call) {
        final String top = call.getString("top"), bottom = call.getString("bottom"), page = call.getString("page", bottom);
        final boolean paint = android.os.Build.VERSION.SDK_INT < 35;
        getActivity().runOnUiThread(() -> {
            try {
                if (top != null) barTop = android.graphics.Color.parseColor(top);
                if (bottom != null) barBottom = android.graphics.Color.parseColor(bottom);
                if (page != null) barPage = android.graphics.Color.parseColor(page);
                fillBars();
                if (paint) {
                    // (بعد ١٧٨، اقتراح Play Console) أندرويد ١٤ وأقدم: لون الشريطين وشكل الأيقونات من androidx EdgeToEdge
                    // (SystemBarStyle: light = أيقونات غامقة، dark = أيقونات فاتحة) بدل setStatusBarColor المتوقّفة.
                    // على أندرويد أقدم من ٨ أيقونات الأزرار الغامقة مش موجودة، فـandroidx بيحط اللون الغامق التاني.
                    if (getActivity() instanceof androidx.activity.ComponentActivity)
                        androidx.activity.EdgeToEdge.enable((androidx.activity.ComponentActivity) getActivity(), barStyle(barTop), barStyle(barBottom));
                    return;
                }
                android.view.Window w = getActivity().getWindow();
                androidx.core.view.WindowInsetsControllerCompat c =
                    androidx.core.view.WindowCompat.getInsetsController(w, w.getDecorView());
                if (top != null) c.setAppearanceLightStatusBars(androidx.core.graphics.ColorUtils.calculateLuminance(barTop) > 0.5);
                if (bottom != null) c.setAppearanceLightNavigationBars(androidx.core.graphics.ColorUtils.calculateLuminance(barBottom) > 0.5);
            } catch (Exception ignored) { }
        });
        call.resolve();
    }

    /** (٢ يناير ٢٠٢٧، إسلام: «لسة المصحف مش واخد الشاشة كاملاً»، زي «آية» و«وحي») وإنت بتقرا في المصحف: شريط الساعة وشريط الأزرار يختفوا، ومع الأدوات يرجعوا.
     *  BEHAVIOR_DEFAULT مش TRANSIENT: مع TRANSIENT إيماءة الرجوع محتاجة مرتين. والسحب من الطرف بيرجّع الشريطين، والصفحة بتخفيهم تاني بعد ٣ ثواني (barFull).
     *  بيرد بمكان الكاميرا بس (top وbottom ببكسل الصفحة)، عشان الصفحة تثبت مكانها والشريطين رايحين جايين. في نص الشاشة أندرويد ما بيخفيهمش: من غير رد */
    @PluginMethod
    public void full(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            JSObject r = new JSObject();
            try {
                android.view.Window w = getActivity().getWindow();
                android.view.View d = w.getDecorView();
                boolean half = android.os.Build.VERSION.SDK_INT >= 24 && getActivity().isInMultiWindowMode();
                if (on && android.os.Build.VERSION.SDK_INT >= 28) {      // من غيره مكان الكاميرا بيبقى شريط أسود لما الساعة تختفي
                    android.view.WindowManager.LayoutParams p = w.getAttributes();
                    if (p.layoutInDisplayCutoutMode == android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT) {
                        p.layoutInDisplayCutoutMode = android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                        w.setAttributes(p);
                    }
                }
                androidx.core.view.WindowInsetsControllerCompat c = androidx.core.view.WindowCompat.getInsetsController(w, d);
                c.setSystemBarsBehavior(androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_DEFAULT);
                int bars = androidx.core.view.WindowInsetsCompat.Type.systemBars();
                if (on && !half) c.hide(bars); else c.show(bars);
                androidx.core.view.WindowInsetsCompat i = androidx.core.view.ViewCompat.getRootWindowInsets(d);
                if (i != null && !half) {
                    androidx.core.graphics.Insets q = i.getInsets(androidx.core.view.WindowInsetsCompat.Type.displayCutout());
                    float k = getActivity().getResources().getDisplayMetrics().density;
                    r.put("top", Math.round(q.top / k * 100) / 100.0);
                    r.put("bottom", Math.round(q.bottom / k * 100) / 100.0);
                }
            } catch (Exception ignored) { }
            call.resolve(r);
        });
    }

    /** keep the screen on while the mushaf or the full-screen tasbeeh is open (only while this activity is visible) */
    @PluginMethod
    public void keepOn(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            try {
                if (on) getActivity().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getActivity().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } catch (Exception ignored) { }
        });
        call.resolve();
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
        PrayerNotes.settle(getContext(), System.currentTimeMillis());   // بالقواعد القديمة، قبل ما الجديدة تتحفظ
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
        String[] r = PrayerCore.testAdhan(getContext(), call.getInt("sec", 60));
        JSObject o = new JSObject();
        if (r != null) { o.put("file", r[0]); o.put("n", r[1]); }
        call.resolve(o);
    }

    /** (build 122) «جرّب التذكير بعد دقيقة» in the adhkar reminder settings */
    @PluginMethod
    public void testAzkar(PluginCall call) {
        PrayerCore.testAzkar(getContext(), call.getInt("sec", 60), call.getString("k", "s"));
        call.resolve();
    }

    /** «جرّبه على هاتفك الآن» في معاينات التذكيرات: الإشعار الحقيقي من الهاتف حالًا، من غير ما يلمس الجدول أو الإعدادات.
     *  k: s / m = أذكار الصباح والمساء (AzkarService)، iq = صوت الإقامة (IqamaService)، fs = شاشة الذكر الكاملة، وغيرهم = إشعار على قناته.
     *  why: perm = الإشعارات مقفولة · channel = نوع الإشعار ده مقفول من إعدادات الهاتف. quiet = وصل من غير صوت. */
    @PluginMethod
    public void previewNote(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        String k = call.getString("k", ""), ch = call.getString("ch", "awbah-pre");
        if ("s".equals(k) || "m".equals(k)) ch = AzkarService.CH;
        if ("iq".equals(k)) ch = IqamaService.CH;
        if ("rp".equals(k)) ch = DhikrService.CH;
        String why = "";
        if (!androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled()) why = "perm";
        else if (android.os.Build.VERSION.SDK_INT >= 26 && !"fs".equals(k)) {
            android.app.NotificationManager nm = c.getSystemService(android.app.NotificationManager.class);
            android.app.NotificationChannel n = nm == null ? null : nm.getNotificationChannel(ch);
            if (n != null && n.getImportance() == android.app.NotificationManager.IMPORTANCE_NONE) why = "channel";
            // أندرويد بيرمي أي إشعار على قناة مش موجودة من غير خطأ، فمايتقالش «تم إرساله». الخدمات (s m iq rp) بتعمل قناتها بنفسها
            else if (n == null && !k.matches("s|m|iq|rp")) why = "err";
        }
        if (why.isEmpty()) try {
            long now = System.currentTimeMillis();
            String title = call.getString("title", ""), body = call.getString("body", "");
            if ("s".equals(k) || "m".equals(k)) {
                androidx.core.content.ContextCompat.startForegroundService(c, new Intent(c, AzkarService.class)
                    .putExtra("k", k).putExtra("at", now).putExtra("test", true).putExtra("snd", call.getString("snd", "")));
            } else if ("iq".equals(k)) {
                androidx.core.content.ContextCompat.startForegroundService(c, new Intent(c, IqamaService.class)
                    .putExtra("name", call.getString("name", "")).putExtra("at", now).putExtra("test", true));
            } else if ("rp".equals(k)) {
                // الملف من تسجيلات الأذكار بس، مش مسار من الصفحة
                String a = call.getString("a", "");
                if (!a.matches("[A-Za-z0-9_-]{1,40}")) throw new IllegalArgumentException("a");
                androidx.core.content.ContextCompat.startForegroundService(c, new Intent(c, DhikrService.class)
                    .putExtra("t", body).putExtra("file", a).putExtra("test", true));
            } else if ("fs".equals(k)) {
                DhikrActivity.intent(c, 7421, title, body, "", "azk").send();
            } else PrayerNotes.preview(c, title, body, ch);
        } catch (Exception e) { why = "err"; }
        r.put("ok", why.isEmpty());
        r.put("why", why);
        r.put("quiet", PrayerCore.silentMode(c) || PrayerCore.muted(c) || AdhanService.playing || AdhanService.inCall(c));
        call.resolve(r);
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
        // (بعد ١٨٢) وقت آخر أذان خلص أو اتوقف، عشان الصفحة ما تعيدوش
        r.put("done", getContext().getSharedPreferences(PrayerCore.PREFS, Context.MODE_PRIVATE).getLong("adhanEnd", 0));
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

    /** (build 138) the app is open at prayer time: the page asks, and the phone's own service plays the adhan.
     *  The page never plays it itself any more, so locking the screen or leaving the app cannot cut it. */
    @PluginMethod
    public void adhanPlay(PluginCall call) {
        JSObject r = new JSObject();
        boolean fajr = Boolean.TRUE.equals(call.getBoolean("fajr", false));
        long at = call.getLong("at", 0L);
        String voice = null;
        try {
            JSONObject cfg = PrayerCore.load(getContext());
            if (cfg != null) voice = cfg.optString(fajr ? "fvoice" : "voice", "");
        } catch (Exception ignored) { }
        String vo = call.getString("voice", "");   // (162) the page sends this prayer's own voice
        if (vo != null && !vo.isEmpty()) voice = vo;
        if (voice == null || voice.isEmpty()) voice = fajr ? "fajr-makkah" : "qatami";
        Long cut = call.getLong("cut", 0L);   // (بعد ١٧٧) الأذان المختصر
        boolean ok = PrayerCore.startAdhan(getContext(), voice, "", "", false, 0L, fajr, at, cut == null ? 0L : cut);
        // الخدمة اترفضت والإشعار (بصوت قناته) اتبعت بدالها: الصفحة ما تشغّلش صوت تاني
        r.put("fb", !ok && androidx.core.app.NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        r.put("playing", AdhanService.playing);
        call.resolve(r);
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
        // (بعد ١٨٢) الخدمة هي اللي بتأذّن دلوقتي: الصوت بتاعها، والصفحة ما تسيبوش من تحتها
        if (!AdhanService.playing) PrayerCore.adhanFocus(getContext(), false);
        call.resolve();
    }

    /** «+ أضف صوت أذان من هاتفك»: the user picks any audio file from his phone; we keep a copy in the
     *  app's own storage (filesDir/adhan/<id>.mp3), so the adhan keeps playing even if the original
     *  file is moved or deleted. Returns the id the settings use (custom/<id>) and the file's name. */
    @PluginMethod
    public void pickAdhan(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("audio/*");
            startActivityForResult(call, i, "pickAdhanResult");
        } catch (Exception e) {
            call.reject("تعذّر فتح مستعرض الملفات");
        }
    }

    @ActivityCallback
    private void pickAdhanResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        try {
            if (result.getResultCode() != android.app.Activity.RESULT_OK
                || result.getData() == null || result.getData().getData() == null) {
                call.resolve(new JSObject());      // the user closed the picker: nothing to do
                return;
            }
            // (٢٣ ديسمبر) النسخ في خيط لوحده: ملف كبير أو من Google Drive كان بيوقّف الشاشة لحد ما يخلص
            final android.net.Uri uri = result.getData().getData();
            new Thread(() -> copyAdhan(call, uri), "awbah-adhan-copy").start();
        } catch (Exception e) {
            call.reject("تعذّر نسخ الملف");
        }
    }

    /** النسخة لازم تتجرّب قبل ما نقول «تمام»: ملف مش بيشتغل كان بيتقبل عادي، والأذان بعدها ما بيتسمعش. وأي فشل بيمسح اللي اتنسخ */
    private void copyAdhan(PluginCall call, android.net.Uri uri) {
        java.io.File out = null;
        boolean ok = false;
        try {
            String name = "مؤذني";
            try (android.database.Cursor cur = getContext().getContentResolver().query(uri, null, null, null, null)) {
                if (cur != null && cur.moveToFirst()) {
                    int ix = cur.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME);
                    if (ix >= 0) {
                        String n = cur.getString(ix);
                        if (n != null && !n.isEmpty()) name = n.replaceAll("\\.(mp3|m4a|aac|wav|ogg)$", "");
                    }
                }
            } catch (Exception ignored) { }
            String id = "c" + System.currentTimeMillis();
            java.io.File dir = new java.io.File(getContext().getFilesDir(), "adhan");
            if (!dir.exists()) dir.mkdirs();
            out = new java.io.File(dir, id + ".mp3");
            try (java.io.InputStream in = getContext().getContentResolver().openInputStream(uri);
                 java.io.FileOutputStream fos = new java.io.FileOutputStream(out)) {
                if (in == null) { call.reject("تعذّرت قراءة الملف"); return; }
                byte[] buf = new byte[65536];
                int r;
                while ((r = in.read(buf)) > 0) fos.write(buf, 0, r);
            }
            android.media.MediaPlayer t = new android.media.MediaPlayer();
            try { t.setDataSource(out.getAbsolutePath()); t.prepare(); ok = true; }
            catch (Exception e) { call.reject("هذا الملف لا يعمل كصوت على هذا الهاتف", "BADAUDIO"); return; }
            finally { t.release(); }
            JSObject ret = new JSObject();
            ret.put("id", "custom/" + id);
            ret.put("name", name);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("تعذّر نسخ الملف");
        } finally {
            if (!ok && out != null) out.delete();
        }
    }

    /** a custom muezzin was removed from the settings: delete its copy from the app's storage */
    @PluginMethod
    public void adhanRemove(PluginCall call) {
        String id = call.getString("id", "");
        if (id.startsWith("custom/") && !id.contains("..")) {
            try { new java.io.File(getContext().getFilesDir(), "adhan/" + id.substring(7) + ".mp3").delete(); }
            catch (Exception ignored) { }
        }
        call.resolve();
    }

    /** (بعد ١٧٦) the result of the last adhan scheduling (PrayerCore.schedLog), for the readiness card */
    @PluginMethod
    public void adhanSched(PluginCall call) {
        JSObject r = new JSObject();
        r.put("s", PrayerCore.adhanSched(getContext()));
        call.resolve(r);
    }

    /** (بعد ١٧٦) Android 12: the «Alarms & reminders» page of this app, when the exact alarm was refused */
    @PluginMethod
    public void exactSettings(PluginCall call) {
        opened(call, android.os.Build.VERSION.SDK_INT >= 31 && open(new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, pkgUri())) || open(appPage()));
    }

    /** the last adhan line, shown quietly under the test button: when it started and why it stopped */
    @PluginMethod
    public void adhanLog(PluginCall call) {
        JSObject r = new JSObject();
        r.put("log", PrayerCore.adhanLog(getContext()));
        call.resolve(r);
    }

    /** (build 114) the last morning / evening adhkar reminder, and what the phone does with the reminder channels:
     *  { log, ch: { id: { imp, snd } }, nv, nm (notification volume / max) } */
    @PluginMethod
    public void azkLog(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("log", AzkarService.logText(c));
        JSObject ch = new JSObject();
        try {
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                android.app.NotificationManager nm = c.getSystemService(android.app.NotificationManager.class);
                for (String id : new String[]{"awbah-pre", "awbah-azkar2", "awbah-iqama"}) {
                    android.app.NotificationChannel x = nm == null ? null : nm.getNotificationChannel(id);
                    if (x == null) continue;
                    JSObject o = new JSObject();
                    o.put("imp", x.getImportance());
                    o.put("snd", x.getSound() != null);
                    ch.put(id, o);
                }
            }
        } catch (Throwable ignored) { }
        r.put("ch", ch);
        try {
            android.media.AudioManager am = (android.media.AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            r.put("nv", am.getStreamVolume(android.media.AudioManager.STREAM_NOTIFICATION));
            r.put("nm", am.getStreamMaxVolume(android.media.AudioManager.STREAM_NOTIFICATION));
        } catch (Throwable ignored) { }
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

    /** silent / vibrate / Do Not Disturb right now (fails open: false when the phone will not say) */
    @PluginMethod
    public void silent(PluginCall call) {
        JSObject r = new JSObject();
        boolean v = false;
        try { v = PrayerCore.silentMode(getContext()); } catch (Throwable ignored) { }
        r.put("silent", v);
        try { r.put("dnd", PrayerCore.dndOnly(getContext())); } catch (Throwable ignored) { }
        try { r.put("muteUntil", PrayerCore.muteUntil(getContext())); } catch (Throwable ignored) { }
        Boolean al = PrayerCore.alarmsHeard(getContext());
        if (al != null) r.put("al", (boolean) al);
        int av = PrayerCore.alarmVolume(getContext());
        if (av >= 0) r.put("av", av);
        call.resolve(r);
    }

    /** Only the short reminder clips packaged in res/raw, never paths supplied by the page. */
    @PluginMethod
    public void reminderClip(PluginCall call) {
        String name = call.getString("name", "");
        if (!("duha_ayah".equals(name) || "wird_ayah".equals(name)
                || "kahf_ayah".equals(name) || "qiyam_ayah".equals(name))) {
            call.reject("Unknown reminder");
            return;
        }
        android.content.res.Resources res = getContext().getResources();
        int id = res.getIdentifier(name, "raw", getContext().getPackageName());
        if (id == 0) { call.reject("Missing reminder"); return; }
        try (java.io.InputStream in = res.openRawResource(id);
             java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) {
                if (out.size() + n > 1024 * 1024) { call.reject("Clip too large"); return; }
                out.write(buf, 0, n);
            }
            JSObject result = new JSObject();
            result.put("data", android.util.Base64.encodeToString(out.toByteArray(), android.util.Base64.NO_WRAP));
            call.resolve(result);
        } catch (Exception e) { call.reject("Clip unavailable"); }
    }

    /** is the app exempt from battery optimisation (so the phone does not stop it in the background)? */
    @PluginMethod
    public void batteryState(PluginCall call) {
        JSObject r = new JSObject();
        boolean ign = false, known = false;
        try {
            if (android.os.Build.VERSION.SDK_INT >= 23) {
                android.os.PowerManager pm = (android.os.PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
                if (pm != null) { ign = pm.isIgnoringBatteryOptimizations(getContext().getPackageName()); known = true; }
            }
        } catch (Throwable ignored) { }
        r.put("ignoring", ign);
        r.put("known", known);
        call.resolve(r);
    }

    /** (162) may the app show a reminder over the lock screen? (Android 14+ lets the user withhold it) */
    @PluginMethod
    public void fsiState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allowed", DhikrActivity.allowed(getContext()));
        r.put("sdk", android.os.Build.VERSION.SDK_INT);
        call.resolve(r);
    }

    /** (بعد ١٧٥، بلاغ «الأذان بيسبق ٣–٤ دقايق» وموبايلين جنب بعض بيأذّنوا مختلف) الأذان بيرنّ على ساعة الموبايل، فلو الساعة
     *  متظبطة يدوي ومتقدمة، الأذان بيسبق بقدرها. auto/autoZone من Settings.Global.AUTO_TIME / AUTO_TIME_ZONE، و(net=true)
     *  skew = ساعة الموبايل ناقص وقت سيرفر جوجل من هيدر Date (دقة ثانية، كفاية لقياس دقايق). */
    @PluginMethod
    public void clockInfo(PluginCall call) {
        final boolean net = Boolean.TRUE.equals(call.getBoolean("net", false));
        final Context c = getContext();
        new Thread(() -> {
            JSObject r = new JSObject();
            try {
                android.content.ContentResolver cr = c.getContentResolver();
                r.put("auto", android.provider.Settings.Global.getInt(cr, android.provider.Settings.Global.AUTO_TIME, 1) == 1);
                r.put("autoZone", android.provider.Settings.Global.getInt(cr, android.provider.Settings.Global.AUTO_TIME_ZONE, 1) == 1);
            } catch (Throwable ignored) { }
            r.put("tz", java.util.TimeZone.getDefault().getID());
            if (net) {
                java.net.HttpURLConnection h = null;
                try {
                    long t0 = System.currentTimeMillis();
                    h = (java.net.HttpURLConnection) new java.net.URL("https://www.google.com/generate_204").openConnection();
                    h.setConnectTimeout(6000); h.setReadTimeout(6000); h.setUseCaches(false); h.setInstanceFollowRedirects(false);
                    h.getResponseCode();
                    long t1 = System.currentTimeMillis(), srv = h.getDate();
                    // نص الثانية: هيدر Date بيقطع الكسور
                    if (srv > 0 && t1 - t0 < 5000) r.put("skew", (t0 + t1) / 2 - (srv + 500));
                } catch (Throwable ignored) {
                } finally { if (h != null) try { h.disconnect(); } catch (Throwable ignored) { } }
            }
            call.resolve(r);
        }).start();
    }

    /** صفحة «التاريخ والوقت» في إعدادات الموبايل */
    @PluginMethod
    public void dateSettings(PluginCall call) {
        opened(call, open(new Intent(android.provider.Settings.ACTION_DATE_SETTINGS)) || open(new Intent(android.provider.Settings.ACTION_SETTINGS)));
    }

    /** (162) the system page where the user allows full-screen reminders (Android 14+), else the app's settings */
    @PluginMethod
    public void fsiSettings(PluginCall call) {
        opened(call, android.os.Build.VERSION.SDK_INT >= 34 && open(new Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, pkgUri())) || open(appPage()));
    }

    /** (بعد ١٧١) صفحة إشعارات أوبة في إعدادات الهاتف: لو المستخدم رفض الإذن قبل كده، أندرويد ما بيعرضش الطلب تاني
     *  (requestPermissions بترجع «مرفوض» على طول — كود @capacitor/local-notifications: requestPermissionForAlias)،
     *  فالطريق الوحيد إنه يفعّلها بنفسه من هنا. Settings.ACTION_APP_NOTIFICATION_SETTINGS من Android 8 (API 26). */
    @PluginMethod
    public void notifSettings(PluginCall call) {
        opened(call, android.os.Build.VERSION.SDK_INT >= 26 && open(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
            .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())) || open(appPage()));
    }

    /** opens the phone's battery-optimisation list (no special permission needed); falls back to the app's own settings page */
    @PluginMethod
    public void batterySettings(PluginCall call) {
        boolean ign = false;
        try {
            if (android.os.Build.VERSION.SDK_INT >= 23) {
                android.os.PowerManager pm = (android.os.PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
                ign = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
            }
        } catch (Throwable ignored) { }
        // (after 162) first the system's one-tap prompt "let Awbah always run in the background?"
        // (needs REQUEST_IGNORE_BATTERY_OPTIMIZATIONS); some phones lack it, so fall back to the list.
        // (23 Dec 2026) once Awbah is allowed, Android closes that prompt by itself and nothing shows, so the button looked dead:
        // then open the app's own page, where the phone keeps autostart and its own battery saver
        opened(call, !ign && (android.os.Build.VERSION.SDK_INT >= 23 && open(new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, pkgUri()))
            || open(new Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))) || open(appPage()));
    }

    /** (build 100) for the update prompt: this build's number and where the app was installed from
     *  (com.android.vending = Google Play; anything else, or empty = the APK link) */
    @PluginMethod
    public void appInfo(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        try {
            android.content.pm.PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            long vc = android.os.Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
            r.put("code", vc);
        } catch (Throwable ignored) { r.put("code", 0); }
        String inst = "";
        try {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                String x = c.getPackageManager().getInstallSourceInfo(c.getPackageName()).getInstallingPackageName();
                inst = x == null ? "" : x;
            } else {
                String x = c.getPackageManager().getInstallerPackageName(c.getPackageName());
                inst = x == null ? "" : x;
            }
        } catch (Throwable ignored) { }
        r.put("installer", inst);
        r.put("own", ownKey(c));
        call.resolve(r);
    }

    /** true = signed with our own key (the GitHub APK). The Google Play copy is signed by Google, so Play cannot update this one:
     *  it has to be removed first. The certificate fingerprint is public (same as SIGN_SHA1 in build-apk.yml). */
    static final String OWN_SHA1 = "2109EDC4B39995FDE43931E8296C7CD6F57A62E6";
    static boolean ownKey(Context c) { return signedBy(c, OWN_SHA1); }
    @SuppressWarnings("deprecation")
    static boolean signedBy(Context c, String sha1) {
        try {
            android.content.pm.PackageManager pm = c.getPackageManager();
            android.content.pm.Signature[] s;
            if (android.os.Build.VERSION.SDK_INT >= 28)
                s = pm.getPackageInfo(c.getPackageName(), android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES).signingInfo.getApkContentsSigners();
            else s = pm.getPackageInfo(c.getPackageName(), android.content.pm.PackageManager.GET_SIGNATURES).signatures;
            return s != null && s.length == 1 && sha1.equals(certSha1(s[0].toByteArray()));
        } catch (Throwable e) { return false; }
    }
    static String certSha1(byte[] cert) throws Exception {
        StringBuilder b = new StringBuilder();
        for (byte x : java.security.MessageDigest.getInstance("SHA-1").digest(cert)) b.append(String.format(java.util.Locale.ROOT, "%02X", x & 0xff));
        return b.toString();
    }

    /** (build 100) opens the app's page in Google Play, or the given link (the APK download) for installs from the link */
    @PluginMethod
    public void openUpdate(PluginCall call) {
        Context c = getContext();
        boolean play = call.getBoolean("play", false);
        String url = call.getString("url", "");
        boolean ok = false;
        if (play) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse("market://details?id=" + c.getPackageName()))
                    .setPackage("com.android.vending").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i); ok = true;
            } catch (Throwable e) {
                url = "https://play.google.com/store/apps/details?id=" + c.getPackageName();
            }
        }
        if (!ok && url != null && url.startsWith("https://")) {
            try {
                c.startActivity(new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                ok = true;
            } catch (Throwable ignored) { }
        }
        JSObject r = new JSObject();
        r.put("opened", ok);
        call.resolve(r);
    }

    /** (build 122) «تابعنا وتواصل معنا»: a web page (Telegram / Facebook open in their own app when installed) or the mail app */
    @PluginMethod
    public void openLink(PluginCall call) {
        String url = call.getString("url", "");
        boolean ok = false;
        if (url != null && (url.startsWith("https://") || url.startsWith("mailto:"))) {
            try {
                Intent i = new Intent(url.startsWith("mailto:") ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, android.net.Uri.parse(url))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i); ok = true;
            } catch (Throwable ignored) { }
        }
        JSObject r = new JSObject();
        r.put("opened", ok);
        call.resolve(r);
    }

    // ---------- home-screen widgets ----------
    /** the page a widget shortcut asked for ("adhkar" / "quran" / "times"), once; "" when none */
    @PluginMethod
    public void takeGo(PluginCall call) {
        String g = MainActivity.go;
        MainActivity.go = null;
        JSObject r = new JSObject();
        r.put("go", g == null ? "" : g);
        call.resolve(r);
    }

    /** the taps made on the widget's tasbih since the last call: { p: { "yyyy-MM-dd": { id: n } } } (then cleared) */
    @PluginMethod
    public void tbTake(PluginCall call) {
        JSObject r = new JSObject();
        try { r.put("p", new JSObject(WidgetUi.take(getContext()).toString())); }
        catch (Exception e) { r.put("p", new JSObject()); }
        call.resolve(r);
    }

    /** (بعد ١٨٣) another window came over the app since this was last cleared: how we know that the phone's «إضافة إلى الشاشة الرئيسية؟» really opened */
    private volatile boolean covered;
    /** the phone was already asked to read our widgets again since the app started */
    private boolean reread;

    @Override
    protected void handleOnPause() { covered = true; super.handleOnPause(); }

    private static String maker() { return String.valueOf(android.os.Build.MANUFACTURER).trim().toLowerCase(java.util.Locale.ROOT); }

    /** how many widgets are on the home screen (count), whether the phone can add one from inside the app (pin), and (بعد ١٨٣) how many of ours
        it knows (reg, see WidgetUi.known) and who made it (mk: the steps on the page differ from one maker to another) */
    @PluginMethod
    public void widgetInfo(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        if (Boolean.TRUE.equals(call.getBoolean("refresh", false))) {
            try {
                android.appwidget.AppWidgetManager manager = android.appwidget.AppWidgetManager.getInstance(c);
                int[] full = manager.getAppWidgetIds(new android.content.ComponentName(c, PrayerWidget.class));
                int[] small = manager.getAppWidgetIds(new android.content.ComponentName(c, PrayerWidgetSmall.class));
                r.put("full", full.length);
                r.put("small", small.length);
                r.put("count", full.length + small.length);
                r.put("delivery", WidgetUi.refreshStatus(c, full, small));
            } catch (RuntimeException unavailable) {
                r.put("delivery", "unavailable");
            }
        } else {
            r.put("count", WidgetUi.count(c));
        }
        boolean pin = false;
        try {
            if (android.os.Build.VERSION.SDK_INT >= 26)
                pin = android.appwidget.AppWidgetManager.getInstance(c).isRequestPinAppWidgetSupported();
        } catch (Throwable ignored) { }
        r.put("pin", pin);
        int reg = WidgetUi.known(c);
        if (reg == 0 && !reread) { reread = true; WidgetUi.reread(c); }
        r.put("reg", reg);
        r.put("mk", maker());
        call.resolve(r);
    }

    /** «أضف الودجت للشاشة الرئيسية»: the phone's own «إضافة إلى الشاشة الرئيسية؟» (k: "full" | "small").
        (بعد ١٨٣، فيديو بوكو) «ok» alone is not enough: Xiaomi, Honor, Huawei, Oppo and Vivo say yes and open nothing while their
        «اختصارات الشاشة الرئيسية» permission is off. So we wait up to two seconds and a half and also answer win (a window really came over the app)
        and count (the widgets on the home screen now: some phones add it at once, with no window). */
    @PluginMethod
    public void widgetPin(final PluginCall call) {
        final Context c = getContext();
        final int had = WidgetUi.count(c);
        boolean ok = false;
        covered = false;
        try {
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                android.appwidget.AppWidgetManager wm = android.appwidget.AppWidgetManager.getInstance(c);
                Class<?> k = "small".equals(call.getString("k", "full")) ? PrayerWidgetSmall.class : PrayerWidget.class;
                if (wm.isRequestPinAppWidgetSupported())
                    ok = wm.requestPinAppWidget(new android.content.ComponentName(c, k), null, null);
            }
        } catch (Throwable ignored) { }
        if (!ok) { pinned(call, false, false, had); return; }
        final android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
        h.postDelayed(new Runnable() {
            int left = 12;
            @Override
            public void run() {
                android.app.Activity a = getActivity();
                boolean win = covered || (a != null && !a.hasWindowFocus());
                int n = WidgetUi.count(c);
                if (win || n > had || --left <= 0) pinned(call, true, win, n);
                else h.postDelayed(this, 200);
            }
        }, 200);
    }

    /** the one answer of widgetPin. When nothing came of it and there is no widget yet, the phone may not have ours in its list: ask it to read them again */
    private void pinned(PluginCall call, boolean ok, boolean win, int count) {
        if (!win && count == 0) WidgetUi.reread(getContext());
        JSObject r = new JSObject();
        r.put("ok", ok);
        r.put("win", win);
        r.put("count", count);
        call.resolve(r);
    }

    /** (بعد ١٨٣) «أذونات أوبة في الهاتف»: the phone's page of this app. Xiaomi (and its Redmi and POCO) keeps «اختصارات الشاشة الرئيسية» on a page of its own,
        «أذونات أخرى». That page is not in Android's documents, so when it does not open the usual page of the app does. */
    @PluginMethod
    public void appSettings(PluginCall call) {
        boolean ok = "xiaomi".equals(maker()) && open(new Intent("miui.intent.action.APP_PERM_EDITOR").setPackage("com.miui.securitycenter").putExtra("extra_pkgname", getContext().getPackageName()));
        if (!ok) ok = open(appPage());
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }

    private android.net.Uri pkgUri() { return android.net.Uri.parse("package:" + getContext().getPackageName()); }
    private Intent appPage() { return new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkgUri()); }
    /** the page says where to go by hand when the phone opened nothing, so a button never stays silent */
    private void opened(PluginCall call, boolean ok) {
        JSObject r = new JSObject();
        r.put("opened", ok);
        call.resolve(r);
    }

    private boolean open(Intent i) {
        try { getContext().startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (Throwable e) { return false; }
    }
    /* ---------- «المكتبة»: كتب PDF ----------
       The book stays where it is on the phone: we take a lasting permission on the phone's own
       address for the file (content://) and read it from there page by page. Nothing is copied
       into the app's storage. */

    /** «+ إضافة كتاب PDF»: the user picks a PDF from his phone */
    @PluginMethod
    public void pickPdf(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("application/pdf");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
            startActivityForResult(call, i, "pickPdfResult");
        } catch (Exception e) {
            call.reject("تعذّر فتح مستعرض الملفات");
        }
    }

    @ActivityCallback
    private void pickPdfResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        try {
            if (result.getResultCode() != android.app.Activity.RESULT_OK
                || result.getData() == null || result.getData().getData() == null) {
                call.resolve(new JSObject());          // the user closed the picker: nothing to do
                return;
            }
            android.net.Uri uri = result.getData().getData();
            try {
                getContext().getContentResolver()
                    .takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } catch (Exception ignored) { }
            String name = "كتاب";
            long size = 0;
            try (android.database.Cursor cur = getContext().getContentResolver().query(uri, null, null, null, null)) {
                if (cur != null && cur.moveToFirst()) {
                    int ix = cur.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME);
                    if (ix >= 0) {
                        String n = cur.getString(ix);
                        if (n != null && !n.isEmpty()) name = n;
                    }
                    int sx = cur.getColumnIndex(android.provider.OpenableColumns.SIZE);
                    if (sx >= 0 && !cur.isNull(sx)) size = cur.getLong(sx);
                }
            } catch (Exception ignored) { }
            if (size <= 0) {
                try (android.content.res.AssetFileDescriptor afd =
                         getContext().getContentResolver().openAssetFileDescriptor(uri, "r")) {
                    if (afd != null) size = afd.getLength();
                } catch (Exception ignored) { }
            }
            JSObject ret = new JSObject();
            ret.put("uri", uri.toString());
            ret.put("name", name);
            ret.put("size", size < 0 ? 0 : size);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("تعذّرت قراءة بيانات الملف");
        }
    }

    /** one part of the book's bytes, read straight from the phone's file (base64, so nothing is
     *  re-encoded or lost); the page asks for the next part until it gets a short one */
    @PluginMethod
    public void pdfChunk(PluginCall call) {
        String uri = call.getString("uri", "");
        long off = call.getLong("offset", 0L);
        int len = call.getInt("len", 524288);
        if (uri == null || uri.isEmpty()) { call.reject("no uri"); return; }
        if (len < 1) len = 1;
        if (len > 4194304) len = 4194304;
        android.net.Uri u = android.net.Uri.parse(uri);
        byte[] buf = new byte[len];
        int total = -1;
        // a real file behind the uri: jump straight to the offset instead of reading from the start
        try (android.os.ParcelFileDescriptor pfd = getContext().getContentResolver().openFileDescriptor(u, "r")) {
            if (pfd != null) {
                try (java.io.FileInputStream fin = new java.io.FileInputStream(pfd.getFileDescriptor())) {
                    java.nio.channels.FileChannel ch = fin.getChannel();
                    ch.position(off);
                    int t = 0;
                    while (t < len) {
                        int r = fin.read(buf, t, len - t);
                        if (r <= 0) break;
                        t += r;
                    }
                    total = t;
                }
            }
        } catch (Exception ignored) { total = -1; }
        if (total >= 0) {
            byte[] out = (total == len) ? buf : java.util.Arrays.copyOf(buf, total);
            JSObject ret = new JSObject();
            ret.put("data", android.util.Base64.encodeToString(out, android.util.Base64.NO_WRAP));
            ret.put("read", total);
            call.resolve(ret);
            return;
        }
        try (java.io.InputStream in = getContext().getContentResolver().openInputStream(u)) {
            if (in == null) { call.reject("تعذّرت قراءة الملف"); return; }
            long skipped = 0;
            while (skipped < off) {
                long sk = in.skip(off - skipped);
                if (sk <= 0) break;
                skipped += sk;
            }
            total = 0;
            while (total < len) {
                int r = in.read(buf, total, len - total);
                if (r <= 0) break;
                total += r;
            }
            byte[] out = (total == len) ? buf : java.util.Arrays.copyOf(buf, total);
            JSObject ret = new JSObject();
            ret.put("data", android.util.Base64.encodeToString(out, android.util.Base64.NO_WRAP));
            ret.put("read", total);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("تعذّرت قراءة الملف");
        }
    }

    /* (build 134) a book is read from start to end through one open stream, part after part.
     * Asking for a part "from byte N" made some phone file providers ignore N (skip() returns 0 there),
     * so the same first part came back again and again and the page waited at 99%. */
    private final java.util.Map<String, java.io.InputStream> pdfIn = new java.util.HashMap<>();

    @PluginMethod
    public void pdfOpen(PluginCall call) {
        String uri = call.getString("uri", "");
        if (uri == null || uri.isEmpty()) { call.reject("no uri"); return; }
        try {
            java.io.InputStream in = getContext().getContentResolver().openInputStream(android.net.Uri.parse(uri));
            if (in == null) { call.reject("تعذّرت قراءة الملف"); return; }
            String id = "s" + System.nanoTime();
            synchronized (pdfIn) { pdfIn.put(id, new java.io.BufferedInputStream(in, 262144)); }
            JSObject ret = new JSObject();
            ret.put("id", id);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("تعذّرت قراءة الملف");
        }
    }

    @PluginMethod
    public void pdfRead(PluginCall call) {
        String id = call.getString("id", "");
        int len = call.getInt("len", 524288);
        if (len < 1) len = 1;
        if (len > 4194304) len = 4194304;
        java.io.InputStream in;
        synchronized (pdfIn) { in = pdfIn.get(id); }
        if (in == null) { call.reject("تعذّرت قراءة الملف"); return; }
        try {
            byte[] buf = new byte[len];
            int total = 0;
            while (total < len) {
                int r = in.read(buf, total, len - total);
                if (r < 0) break;
                if (r == 0) continue;
                total += r;
            }
            if (total < len) {                                   // the end of the file: let it go
                synchronized (pdfIn) { pdfIn.remove(id); }
                try { in.close(); } catch (Exception ignored) { }
            }
            byte[] out = (total == len) ? buf : java.util.Arrays.copyOf(buf, total);
            JSObject ret = new JSObject();
            ret.put("data", android.util.Base64.encodeToString(out, android.util.Base64.NO_WRAP));
            ret.put("read", total);
            call.resolve(ret);
        } catch (Exception e) {
            synchronized (pdfIn) { pdfIn.remove(id); }
            try { in.close(); } catch (Exception ignored) { }
            call.reject("تعذّرت قراءة الملف");
        }
    }

    @PluginMethod
    public void pdfClose(PluginCall call) {
        String id = call.getString("id", "");
        java.io.InputStream in;
        synchronized (pdfIn) { in = pdfIn.remove(id); }
        if (in != null) { try { in.close(); } catch (Exception ignored) { } }
        call.resolve();
    }

    /* ---------- (بناء ١٤٢) نسخة الكتاب جوه مساحة التطبيق ----------
       (أ) الكتب بتفضل في التطبيق بعد ما المستخدم يمسح الملف من الموبايل: بننسخ الـPDF مرة واحدة
       لمخزن التطبيق الخاص وبنقرا من النسخة دي.
       (ب) الحذف من «كتبي» بيمسح النسخة نفسها وبيحرّر المساحة. */

    private java.io.File booksDir() {
        java.io.File d = new java.io.File(getContext().getFilesDir(), "books");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private boolean isOwnBook(String uri) {
        if (uri == null || !uri.startsWith("file://")) return false;
        try {
            String p = new java.io.File(android.net.Uri.parse(uri).getPath()).getCanonicalPath();
            return p.startsWith(booksDir().getCanonicalPath() + java.io.File.separator);
        } catch (Exception e) { return false; }
    }

    /** نفس المحتوى بالبايت؟ من غير نسخة تانية على الهاتف (المساحة ممكن تكون قليلة) */
    private boolean sameBytes(String uri, java.io.File f) throws Exception {
        try (java.io.InputStream a = getContext().getContentResolver().openInputStream(android.net.Uri.parse(uri));
             java.io.DataInputStream b = new java.io.DataInputStream(new java.io.FileInputStream(f))) {
            if (a == null) throw new java.io.IOException(uri);
            byte[] p = new byte[262144], q = new byte[262144];
            long left = f.length();
            int r;
            while ((r = a.read(p)) > 0) {
                if (r > left) return false;
                b.readFully(q, 0, r);
                left -= r;
                for (int i = 0; i < r; i++) if (p[i] != q[i]) return false;
            }
            return left == 0;
        }
    }

    /** copies the picked PDF into the app's own storage once (same source and same content → same file, no duplicates).
     *  (٢٣ ديسمبر) كتاب تاني بنفس الاسم والمكان («1.pdf» اتبدّل): كان بيفتح القديم. دلوقتي ليه نسخته، والقديم بيفضل زي ما هو */
    @PluginMethod
    public void pdfImport(PluginCall call) {
        String uri = call.getString("uri", "");
        if (uri == null || uri.isEmpty()) { call.reject("no uri"); return; }
        java.io.File tmp = null;
        try {
            String key;
            java.io.File out;
            for (int n = 0; ; n++) {
                key = java.util.UUID.nameUUIDFromBytes((n == 0 ? uri : uri + "|" + n).getBytes("UTF-8")).toString();
                out = new java.io.File(booksDir(), key + ".pdf");
                if (!out.exists() || out.length() == 0) break;
                if (!sameBytes(uri, out)) continue;
                JSObject ret = new JSObject();
                ret.put("uri", "file://" + out.getAbsolutePath());
                ret.put("size", out.length());
                ret.put("copied", false);
                call.resolve(ret);
                return;
            }
            tmp = new java.io.File(booksDir(), key + ".part");
            long total = 0;
            try (java.io.InputStream in = getContext().getContentResolver().openInputStream(android.net.Uri.parse(uri));
                 java.io.OutputStream os = new java.io.BufferedOutputStream(new java.io.FileOutputStream(tmp))) {
                if (in == null) { call.reject("تعذّرت قراءة الملف"); return; }
                byte[] buf = new byte[262144];
                int r;
                while ((r = in.read(buf)) > 0) { os.write(buf, 0, r); total += r; }
                os.flush();
            }
            if (!tmp.renameTo(out)) { call.reject("تعذّر نسخ الكتاب"); return; }
            JSObject ret = new JSObject();
            ret.put("uri", "file://" + out.getAbsolutePath());
            ret.put("size", total);
            ret.put("copied", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("تعذّر نسخ الكتاب إلى التطبيق");
        } finally {
            if (tmp != null) tmp.delete();   // بعد rename الناجح مش موجود أصلًا
        }
    }

    /** deletes the app's own copy (never touches a file that lives outside the app) */
    @PluginMethod
    public void pdfDelete(PluginCall call) {
        String uri = call.getString("uri", "");
        long freed = 0;
        boolean deleted = false;
        if (isOwnBook(uri)) {
            try {
                java.io.File f = new java.io.File(android.net.Uri.parse(uri).getPath());
                freed = f.length();
                deleted = f.delete();
            } catch (Exception ignored) { }
        }
        JSObject ret = new JSObject();
        ret.put("deleted", deleted);
        ret.put("freed", freed);
        call.resolve(ret);
    }

    /** how much space the app's copies take now */
    @PluginMethod
    public void pdfUsed(PluginCall call) {
        long total = 0;
        java.io.File[] fs = booksDir().listFiles();
        if (fs != null) for (java.io.File f : fs) total += f.length();
        JSObject ret = new JSObject();
        ret.put("used", total);
        call.resolve(ret);
    }

    /** the book was removed from «كتبي»: let go of the permission we held on the phone's file
     *  (the file itself is never touched) */
    @PluginMethod
    public void pdfForget(PluginCall call) {
        String uri = call.getString("uri", "");
        if (uri != null && !uri.isEmpty()) {
            try {
                getContext().getContentResolver().releasePersistableUriPermission(
                    android.net.Uri.parse(uri), Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } catch (Exception ignored) { }
        }
        call.resolve();
    }

}
