package com.awbah.app;
import android.app.*;import android.content.*;import android.media.*;import android.os.Build;import com.getcapacitor.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import java.util.concurrent.TimeUnit;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (1.1.1) الأذان خلص والتلاوة واقفة بسببه: الصفحة بيوصلها «adhanEnd» بوقته، والخدمة تفضل في المقدمة طول الأذان. ومش بيوصل جوّه مكالمة ولا فوق صوت تاني ولا لو رجعت لوحدها */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,AudioTest.Am.class,ActTest.SwShadow.class})
public class BackTest extends Sim{
  int n=0;void ok(boolean c,String t){n++;if(!c)bad.add(t);}
  void send(Intent i){AudioTest.Am.fg0=FgShadow.n;if(Build.VERSION.SDK_INT>=26)app.startForegroundService(i);else app.startService(i);pump();}
  void go(long ms){ShadowLooper.idleMainLooper(ms,TimeUnit.MILLISECONDS);pump();}
  List<String> ends(){List<String> r=new ArrayList<>();synchronized(PlugTest.resp){for(String s:PlugTest.resp)if(s.contains("adhanEnd"))r.add(s);}return r;}
  void all()throws Exception{String raw=read("new_rp.json");boot(day0(J(raw),11,0));ShadowMediaPlayer.setMediaInfoProvider(ds->new ShadowMediaPlayer.MediaInfo(60000,0));PrayerCore.save(app,raw);
    if(Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);}
    AudioTest.Am.req=AudioTest.Am.refused=AudioTest.Am.failNext=0;AudioTest.Am.held=null;PlugTest.resp.clear();
    ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();AwbahNativePlugin P=AwbahNativePlugin.INST;PlugTest.MH mh=new PlugTest.MH(P.getBridge());
    P.addListener(new PluginCall(mh,"AwbahNative","L","addListener",new JSObject("{\"eventName\":\"media\"}")));
    AudioManager au=(AudioManager)app.getSystemService(Context.AUDIO_SERVICE);
    for(int k=0;k<6;k++){String t=new String[]{"عادي","مكالمة","تطبيق تاني","رجعت لوحدها","زرار الإيقاف","مفيش تلاوة"}[k];PlugTest.resp.clear();go(20000);
      if(k!=5){MediaService.push(app,"الكهف","الحصري",true);pump();}
      send(new Intent(app,AdhanService.class).putExtra("file","qatami").putExtra("name","الظهر").putExtra("at",now()));ok(AdhanService.playing&&PrayerCore.adhanFocusHeld(),t+": الأذان شغال");
      if(k!=5){MediaService.push(app,"الكهف","الحصري",false);pump();ok(MediaService.inst!=null&&MediaService.inst.fg,t+": الخدمة في المقدمة طول الأذان");}
      go(30000);ok(ends().isEmpty(),t+": ولا حاجة في نص الأذان");if(k==1)au.setMode(AudioManager.MODE_IN_CALL);
      send(new Intent(app,AdhanService.class).setAction(AdhanService.A_STOP));ok(!AdhanService.playing,t+": الأذان وقف");
      if(k==2)shadowOf(au).setIsMusicActive(true);if(k==3){go(300);MediaService.push(app,"الكهف","الحصري",true);pump();}
      go(2000);List<String> e=ends();boolean want=k==0||k==4;ok(e.size()==(want?1:0),t+": الرسالة "+e);
      if(want&&e.size()==1){java.util.regex.Matcher m=java.util.regex.Pattern.compile("\"ms\":(\\d+)").matcher(e.get(0));ok(m.find()&&Long.parseLong(m.group(1))>=30000&&Long.parseLong(m.group(1))<40000,t+": ومعاها مدة الأذان "+e);}
      if(k==0){MediaService.push(app,"الكهف","الحصري",true);pump();go(16000);ok(MediaService.inst!=null&&MediaService.inst.fg&&MediaService.playing,"والتلاوة رجعت والخدمة لسه في المقدمة");}
      if(want&&k==4){go(16000);ok(MediaService.inst!=null&&!MediaService.inst.fg,"ولو ما رجعتش: الخدمة تسيب المقدمة بعد ١٥ ثانية");}
      au.setMode(AudioManager.MODE_NORMAL);shadowOf(au).setIsMusicActive(false);MediaService.halt();pump();}
    /* الصوت اتاخد وplaying لسه ما اتقالتش: الصفحة سبقت */
    MediaService.push(app,"الكهف","الحصري",true);pump();PrayerCore.adhanFocus(app,true);MediaService.push(app,"الكهف","الحصري",false);ok(MediaService.inst!=null&&MediaService.inst.fg,"الصفحة سبقت الأذان بلحظة: الخدمة لسه في المقدمة");PrayerCore.adhanFocus(app,false);MediaService.halt();
    c.pause().stop().destroy();System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"التلاوة بعد الأذان API "+Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n);for(String s:bad)System.out.println("✗   "+s);assertTrue(bad.toString(),bad.isEmpty());}
  @Test @Config(sdk=26) public void a26()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
}
