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
  /* (بناء ١٩٦) مكان الشريطين على WebView أقدم من ١٤٠: أي View أخد الـpadding فعلًا لازم خلفيته بلون الصفحة. PlugTest كان بيسأل عن View تاني، فنجح والهاتف أبيض */
  void bars(String wv)throws Exception{JSONObject d=J(read("new_full.json"));boot(day0(d,9,0));PrayerCore.save(app,d.toString());
    android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName=wv;ShadowWebView.setCurrentWebViewPackage(pi);
    ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class,new Intent(app,MainActivity.class)).setup();MainActivity m=c.get();shadowOf(Looper()).idle();
    View decor=m.getWindow().getDecorView();androidx.core.graphics.Insets in=androidx.core.graphics.Insets.of(0,60,0,40);Runnable go=()->{androidx.core.view.ViewCompat.dispatchApplyWindowInsets(decor,new androidx.core.view.WindowInsetsCompat.Builder().setInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars(),in).build());shadowOf(Looper()).idle();};
    AwbahNativePlugin P=(AwbahNativePlugin)m.getBridge().getPlugin("AwbahNative").getInstance();
    com.getcapacitor.PluginCall call=new com.getcapacitor.PluginCall(null,"A","b","bars",new com.getcapacitor.JSObject("{\"top\":\"#0f3d2e\",\"bottom\":\"#fffdf7\"}")){@Override public void resolve(){}};
    for(int k=0;k<2;k++){P.bars(call);shadowOf(Looper()).idle();
      if(k==1){android.content.res.Configuration q=new android.content.res.Configuration(m.getResources().getConfiguration());q.orientation=android.content.res.Configuration.ORIENTATION_LANDSCAPE;m.onConfigurationChanged(q);shadowOf(Looper()).idle();}
      go.run();View v=m.getBridge().getWebView();while(v!=null&&v.getPaddingTop()==0)v=v.getParent()instanceof View?(View)v.getParent():null;
      assertNotNull("مفيش View خد مكان الشريط",v);Object bg=v.getBackground();String w=v.getClass().getSimpleName()+(k==1?" بعد لفّ الهاتف":"")+" API "+android.os.Build.VERSION.SDK_INT+": "+bg;
      assertTrue("✗ مكان الشريطين أبيض: "+w,bg instanceof AwbahNativePlugin.BarFill&&((AwbahNativePlugin.BarFill)bg).top==0xFF0F3D2E&&((AwbahNativePlugin.BarFill)bg).bottom==0xFFFFFDF7);System.out.println("✓ مكان الشريطين بلون الصفحة "+w);}
    // (١٩٧ على أندرويد ١٦) الهاتف سايب مكان الساعة، والصفحة غيّرت لونها (الليل): DecorView بيصفّر الـpadding مع كل setBackground، فالعنوان طلع فوق الساعة لحد ما الهاتف يتلفّ.
    // التجربة اللي فوق كانت بتبعت الـinsets بعد bars() كل مرة، فخبّت الغلطة دي. هنا من غير ما نبعتها تاني، ومن غير idle
    go.run();assertEquals(60,decor.getPaddingTop());
    com.getcapacitor.PluginCall night=new com.getcapacitor.PluginCall(null,"A","b","bars",new com.getcapacitor.JSObject("{\"top\":\"#040a1a\",\"bottom\":\"#121d37\"}")){@Override public void resolve(){}};
    P.bars(night);String w="فوق "+decor.getPaddingTop()+" تحت "+decor.getPaddingBottom()+" API "+android.os.Build.VERSION.SDK_INT;
    assertTrue("✗ مكان الساعة اتمسح لما اللون اتغيّر: "+w,decor.getPaddingTop()==60&&decor.getPaddingBottom()==40);
    assertEquals(0xFF040A1A,((AwbahNativePlugin.BarFill)decor.getBackground()).top);System.out.println("✓ اللون اتغيّر ومكان الساعة فضل: "+w);
    c.pause().stop().destroy();}
  /* (٢ يناير ٢٠٢٧، فيديو إسلام) الرجوع للتطبيق: الخلفية ورا الصفحة كانت نصها أزرق ونصها فاتح. لون الشريط في مكانه بس، والباقي لون الصفحة */
  @Test @GraphicsMode(GraphicsMode.Mode.NATIVE) @Config(sdk=34) public void fill(){View v=new View(RuntimeEnvironment.getApplication());v.setPadding(0,60,0,40);int T=0xFF255F98,B=0xFFFFFDF7,G=0xFFF6F2E6;AwbahNativePlugin.BarFill f=new AwbahNativePlugin.BarFill(v,T,B,G);f.setBounds(0,0,100,800);
    android.graphics.Bitmap m=android.graphics.Bitmap.createBitmap(100,800,android.graphics.Bitmap.Config.ARGB_8888);f.draw(new android.graphics.Canvas(m));int[][] q={{0,T},{59,T},{60,G},{399,G},{401,G},{759,G},{760,B},{799,B}};for(int[] x:q)assertEquals("صف "+x[0],x[1],m.getPixel(50,x[0]));System.out.println("✓ الخلفية ورا الصفحة: الشريطين في مكانهم والباقي لون الصفحة");}
  static android.os.Looper Looper(){return android.os.Looper.getMainLooper();}
  @Test @Config(sdk=30) public void bars30()throws Exception{bars("83.0.4103.106");}
  @Test @Config(sdk=34) public void bars34()throws Exception{bars("113.0.5672.136");}
  @Test @Config(sdk=36) public void bars36()throws Exception{bars("133.0.6943.137");}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=29) public void a29()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}

  public static class FakeSw extends android.webkit.ServiceWorkerController{@Override public android.webkit.ServiceWorkerWebSettings getServiceWorkerWebSettings(){return null;}@Override public void setServiceWorkerClient(android.webkit.ServiceWorkerClient c){}}
  @Implements(android.webkit.ServiceWorkerController.class) public static class SwShadow{@Implementation protected static android.webkit.ServiceWorkerController getInstance(){return new FakeSw();}}
}
