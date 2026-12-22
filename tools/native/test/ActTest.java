package com.awbah.app;
import android.app.*;import android.content.*;import android.view.*;import android.widget.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,ActTest.SwShadow.class})
public class ActTest extends Sim{
  Button find(View v,String t){if(v instanceof Button&&t.contentEquals(((Button)v).getText()))return(Button)v;if(v instanceof ViewGroup)for(int i=0;i<((ViewGroup)v).getChildCount();i++){Button b=find(((ViewGroup)v).getChildAt(i),t);if(b!=null)return b;}return null;}
  void all()throws Exception{JSONObject d=J(read("new_full.json"));d.put("fsz","all");long t0=day0(d,9,0);boot(t0);PrayerCore.save(app,d.toString());
    assertTrue(DhikrActivity.wanted(app,"azk")&&DhikrActivity.wanted(app,"dhikr"));
    for(String b:new String[]{"افتح","إغلاق"}){Intent in=shadowOf(DhikrActivity.intent(app,7418,"أذكار الصباح","حان وقت أذكار الصباح","adhkar-sabah","azk")).getSavedIntent();
      ActivityController<DhikrActivity> c=Robolectric.buildActivity(DhikrActivity.class,in).setup();DhikrActivity a=c.get();find(a.getWindow().getDecorView(),b).performClick();assertTrue(a.isFinishing());c.pause().stop().destroy();}
    // تذكير بالشاشة الكاملة
    app.startService(new Intent(app,AzkarService.class).putExtra("k","s").putExtra("at",now()));pump();Notification n=shadowOf(nm).getNotification(AzkarService.ID);System.out.println("✓ fullScreenIntent API "+android.os.Build.VERSION.SDK_INT+" "+(n.fullScreenIntent!=null)+" allowed "+DhikrActivity.allowed(app));
    String r;try{if(android.os.Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);}ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class,new Intent(app,MainActivity.class).putExtra(WidgetUi.GO,"adhkar"));c.create().start().postCreate(null).resume().visible();assertTrue(PrayerCore.foreground);assertEquals("adhkar",MainActivity.go);
      MainActivity m=c.get();MainActivity.volCount=true;assertTrue(m.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN,KeyEvent.KEYCODE_VOLUME_UP)));assertTrue(m.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP,KeyEvent.KEYCODE_VOLUME_UP)));
      c.newIntent(new Intent(app,MainActivity.class).putExtra(WidgetUi.GO,"quran"));assertEquals("quran",MainActivity.go);
      c.pause();assertFalse(PrayerCore.foreground);c.stop();assertFalse(MainActivity.volCount);c.destroy();r="✓ MainActivity اشتغلت وقفلت";}
    catch(Throwable e){StringBuilder b=new StringBuilder("✗ MainActivity "+e);for(StackTraceElement x:e.getStackTrace())if(b.length()<900)b.append(" < "+x);r=b.toString();}
    System.out.println(r+" API "+android.os.Build.VERSION.SDK_INT);assertTrue(r,r.startsWith("✓"));}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=29) public void a29()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}

  public static class FakeSw extends android.webkit.ServiceWorkerController{@Override public android.webkit.ServiceWorkerWebSettings getServiceWorkerWebSettings(){return null;}@Override public void setServiceWorkerClient(android.webkit.ServiceWorkerClient c){}}
  @Implements(android.webkit.ServiceWorkerController.class) public static class SwShadow{@Implementation protected static android.webkit.ServiceWorkerController getInstance(){return new FakeSw();}}
}
