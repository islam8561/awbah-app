package com.awbah.app;
import android.app.*;import android.content.*;import android.os.*;import android.webkit.WebView;import com.getcapacitor.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.concurrent.TimeUnit;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (٣١ ديسمبر ٢٠٢٦) عملية عرض الصفحة ماتت (ذاكرة قليلة أو وقعت): «اتعاملت» = true، وإلا الـWebView بيقفل التطبيق كله ومعاه الأذان. قدام المستخدم صفحة جديدة، وفي الخلفية لما يرجع */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,AudioTest.Am.class,ActTest.SwShadow.class})
public class GoneTest extends Sim{
  int n=0;void ok(boolean c,String t){n++;if(!c)bad.add(t);}
  void go(long ms){ShadowLooper.idleMainLooper(ms,TimeUnit.MILLISECONDS);pump();}
  static WebView web(ActivityController<MainActivity> c){return c.get().getBridge().getWebView();}
  static boolean die(ActivityController<MainActivity> c){return new BridgeWebViewClient(c.get().getBridge()).onRenderProcessGone(web(c),null);}
  void all()throws Exception{String raw=read("new_rp.json");boot(day0(J(raw),11,0));ShadowMediaPlayer.setMediaInfoProvider(ds->new ShadowMediaPlayer.MediaInfo(60000,0));PrayerCore.save(app,raw);
    if(Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);}
    AudioTest.Am.req=AudioTest.Am.refused=AudioTest.Am.failNext=0;AudioTest.Am.held=null;
    ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();
    /* قدام المستخدم، والتلاوة شغالة */
    MainActivity a=c.get();WebView w=web(c);MediaService.push(app,"الكهف","الحصري",true);pump();ok(MediaService.inst!=null,"التلاوة شغالة");MainActivity.volCount=true;
    ok(die(c),"قدام المستخدم: اتعاملنا (من غيرها التطبيق كله بيتقفل)");ok(shadowOf(w).wasDestroyCalled()&&w.getParent()==null,"الصفحة الميتة اتشالت");ok(MediaService.inst==null&&MediaService.title.isEmpty(),"إشعار التلاوة اتشال");ok(!MainActivity.volCount,"أزرار الصوت رجعت للصوت");
    go(500);ok(c.get()!=a&&a.isDestroyed()&&!c.get().isFinishing(),"واحدة جديدة مكانها");ok(web(c)!=w&&!shadowOf(web(c)).wasDestroyCalled(),"وصفحتها جديدة");ok(AwbahNativePlugin.INST!=null&&AwbahNativePlugin.INST.getActivity()==c.get(),"والكود بيكلّم الجديدة");
    /* في الخلفية والأذان شغال */
    go(120000);a=c.get();w=web(c);c.pause().stop();Intent i=new Intent(app,AdhanService.class).putExtra("file","qatami").putExtra("name","الظهر").putExtra("at",now());AudioTest.Am.fg0=FgShadow.n;if(Build.VERSION.SDK_INT>=26)app.startForegroundService(i);else app.startService(i);pump();ok(AdhanService.playing,"الأذان شغال");
    ok(die(c),"في الخلفية: اتعاملنا");go(3000);ok(AdhanService.playing,"والأذان مكمّل");ok(shadowOf(w).wasDestroyCalled(),"والصفحة الميتة اتشالت");ok(c.get()==a&&!a.isFinishing(),"ومن غير ما نحمّل صفحة والذاكرة قليلة");
    AwbahNativePlugin.emit("adhanEnd",5);AwbahNativePlugin.emitKey("up");go(200);ok(true,"كلام للصفحة وهي ميتة: ما بيوقّعش");
    c.restart().start().resume();go(500);ok(c.get()!=a&&web(c)!=w,"ولما رجع: صفحة جديدة");ok(AdhanService.playing,"والأذان ما اتقطعش");
    app.startService(new Intent(app,AdhanService.class).setAction(AdhanService.A_STOP));pump();
    /* بتموت كل ما تتفتح: ما نلفّش */
    go(120000);for(int k=0;k<3;k++){ok(die(c),"ورا بعض "+k);go(400);ok(!c.get().isFinishing(),"لسه بيحاول "+k);}ok(die(c),"الرابعة");ok(c.get().isFinishing(),"الرابعة في دقيقة: الشاشة بتتقفل من غير دايرة");
    System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"عملية الصفحة ماتت API "+Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n);for(String s:bad)System.out.println("✗   "+s);assertTrue(bad.toString(),bad.isEmpty());}
  @Test @Config(sdk=26) public void a26()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
}
