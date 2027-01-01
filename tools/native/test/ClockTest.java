package com.awbah.app;
import android.app.*;import android.webkit.*;import com.getcapacitor.*;import org.json.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.lang.reflect.*;import java.util.*;
import static org.junit.Assert.*;
/** (١ يناير ٢٠٢٧) ساعة الهاتف للصفحة (PageClock): الفروق صح بالدقيقة في كل المناطق، وموجودة قبل أول تحميل للصفحة. ناحية الصفحة: tools/clock.js */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,AudioTest.Am.class,ActTest.SwShadow.class,ClockTest.Wv.class})
public class ClockTest extends Sim{
  static final List<Object> AT=new ArrayList<>();
  @Implements(WebView.class) public static class Wv extends ShadowWebView{@Override @Implementation protected void loadUrl(String u){AT.add(getJavascriptInterface("AwbahClock"));super.loadUrl(u);}
    @Override @Implementation protected void loadUrl(String u,Map<String,String> h){AT.add(getJavascriptInterface("AwbahClock"));super.loadUrl(u,h);}}
  int n=0;void ok(boolean c,String t){n++;if(!c)bad.add(t);}
  static int from(JSONArray L,long t)throws Exception{int o=L.getJSONArray(0).getInt(1);for(int i=1;i<L.length();i++)if(t>=L.getJSONArray(i).getLong(0))o=L.getJSONArray(i).getInt(1);return o;}
  void run()throws Exception{long D=86400000L,now=1798761600000L;/* ١ يناير ٢٠٢٧ */
    for(String id:new String[]{"Africa/Cairo","Asia/Riyadh","Europe/London","Asia/Gaza","Africa/Casablanca","Asia/Beirut","America/New_York","America/Santiago","Australia/Lord_Howe","Asia/Kolkata","America/St_Johns","Pacific/Apia","UTC"}){TimeZone z=TimeZone.getTimeZone(id);JSONArray L=new JSONArray(PageClock.list(z,now));int w=0;long last=-1;
      for(long t=now-399*D;t<now+799*D;t+=3600000L)if(from(L,t)!=z.getOffset(t)/60000)w++;
      for(int i=1;i<L.length();i++){long t=L.getJSONArray(i).getLong(0);if(z.getOffset(t)/60000!=L.getJSONArray(i).getInt(1)||z.getOffset(t-1)/60000!=L.getJSONArray(i-1).getInt(1)||t<=last)w++;last=t;}
      ok(w==0&&L.getJSONArray(0).getLong(0)==0,id+": "+w+" ساعة غلط من ٢٨ ألف، "+L);}
    PageClock k=new PageClock();TimeZone was=TimeZone.getDefault();
    try{TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"));ok(k.list().equals("[[0,330]]"),"منطقة الهاتف نفسه: "+k.list());}finally{TimeZone.setDefault(was);}
    TimeZone c=TimeZone.getTimeZone("Africa/Cairo");long sm=1689379200000L;ok(k.at("Africa/Cairo",(double)sm)==c.getOffset(sm)/60000&&k.at("Asia/Kolkata",0)==330&&k.at("مش منطقة",0)==0,"أي منطقة بالاسم");
    int pub=0;for(Method m:PageClock.class.getDeclaredMethods())if(!m.getName().startsWith("$$robo$$")&&m.isAnnotationPresent(JavascriptInterface.class)){pub++;ok(Modifier.isPublic(m.getModifiers())&&(m.getName().equals("list")||m.getName().equals("at")),"متاح للصفحة: "+m);}ok(pub==2,"اللي متاح للصفحة حاجتين بس: "+pub);
    String raw=read("new_rp.json");boot(day0(J(raw),11,0));PrayerCore.save(app,raw);if(android.os.Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="91.0.4472.114";ShadowWebView.setCurrentWebViewPackage(pi);}AT.clear();ActivityController<MainActivity> a=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();pump();
    ok(!AT.isEmpty()&&AT.get(0) instanceof PageClock,"متاحة قبل أول تحميل للصفحة "+AT);a.pause().stop().destroy();pump();
    System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"ساعة الهاتف للصفحة API "+android.os.Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n);for(String s:bad)System.out.println("✗   "+s);assertTrue(bad.toString(),bad.isEmpty());}
  @Test @Config(sdk=24) public void a24()throws Exception{run();}
  @Test @Config(sdk=30) public void a30()throws Exception{run();}
  @Test @Config(sdk=36) public void a36()throws Exception{run();}
}
