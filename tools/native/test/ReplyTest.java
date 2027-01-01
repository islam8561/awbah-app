package com.awbah.app;
import android.app.*;import android.webkit.WebView;import com.getcapacitor.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.lang.reflect.*;import java.util.*;
import static org.junit.Assert.*;
/** (١ يناير ٢٠٢٧) مكوّن العرض من ٨٣ لـ١٠٩: الرد على صفحة ماتت أو بتعيد التحميل بيوقّع التطبيق كله (JsReplyProxy.postMessage، اتصلّح في ١١٠). الرد عليه لازم يبقى بالطريق القديم، وكل الإعدادات التانية هي هي بالحرف */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,AudioTest.Am.class,ActTest.SwShadow.class})
public class ReplyTest extends Sim{
  int n=0;void ok(boolean c,String t){n++;if(!c)bad.add(t);}
  static String ua(String v){return "Mozilla/5.0 (Linux; Android 11; sdk_gphone_x86_64 Build/RSR1; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/"+v+" Mobile Safari/537.36";}
  /* كل خانة في إعدادات Capacitor، عشان أصل الصفحة (https://localhost) والبيانات وإعدادات الإضافات ما تتغيّرش */
  static Map<String,String> all(CapConfig c)throws Exception{Map<String,String> m=new TreeMap<>();for(Field f:CapConfig.class.getDeclaredFields()){if(Modifier.isStatic(f.getModifiers()))continue;f.setAccessible(true);Object v=f.get(c);
    if(v instanceof Map){StringBuilder s=new StringBuilder();for(Map.Entry<?,?> e:new TreeMap<Object,Object>((Map<?,?>)v).entrySet())s.append(e.getKey()).append('=').append(((PluginConfig)e.getValue()).getConfigJSON()).append('\n');v=s;}
    m.put(f.getName(),v instanceof Object[]?Arrays.toString((Object[])v):String.valueOf(v));}return m;}
  void run()throws Exception{String raw=read("new_rp.json");boot(day0(J(raw),11,0));PrayerCore.save(app,raw);Map<String,String> std=all(CapConfig.loadDefault(app));String url=null;
    for(Object[] x:new Object[][]{{"143.0.7499.10",false},{"110.0.5481.153",false},{"109.0.5414.123",true},{"91.0.4472.114",true},{"83.0.4103.106",true},{"82.0.4085.1",false},{"74.0.3729.185",false}}){String v=(String)x[0];boolean old=(Boolean)x[1];
      if(android.os.Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName=v;ShadowWebView.setCurrentWebViewPackage(pi);}ShadowWebSettings.setDefaultUserAgent(ua(v));
      ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();Bridge b=c.get().getBridge();
      ok(b.getConfig().isUsingLegacyBridge()==old,v+": "+(old?"الرد بالطريق القديم":"زي ما هو"));Map<String,String> m=all(b.getConfig());List<String> d=new ArrayList<>();for(String k:std.keySet())if(!k.equals("useLegacyBridge")&&!k.equals("configJSON")&&!std.get(k).equals(m.get(k)))d.add(k+": "+std.get(k)+" ← "+m.get(k));
      ok(m.size()==std.size()&&d.isEmpty(),v+": باقي الإعدادات هي هي "+d);if(url==null)url=b.getLocalUrl();ok("https://localhost".equals(b.getLocalUrl())&&url.equals(b.getLocalUrl()),v+": نفس عنوان الصفحة (البيانات متعلّقة بيه) "+b.getLocalUrl());
      c.pause().stop().destroy();pump();}
    ok(std.get("pluginsConfiguration")==null||std.toString().contains("ic_stat_awbah"),"إعدادات الإضافات اتقرت");ok(!CapConfig.loadFromAssets(app,"مش-موجود").isUsingLegacyBridge(),"ملف ناقص: ما نستخدموش");
    System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"الرد على المكوّن القديم API "+android.os.Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n);for(String s:bad)System.out.println("✗   "+s);assertTrue(bad.toString(),bad.isEmpty());}
  @Test @Config(sdk=24) public void a24()throws Exception{run();}
  @Test @Config(sdk=30) public void a30()throws Exception{run();}
  @Test @Config(sdk=33) public void a33()throws Exception{run();}
  @Test @Config(sdk=36) public void a36()throws Exception{run();}
}
