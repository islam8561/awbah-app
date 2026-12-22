package com.awbah.app;
import android.app.*;import android.content.*;import android.media.*;import android.os.Build;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import java.util.concurrent.TimeUnit;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (بعد ١٨٢) الصوت والمكالمات: قاعدة أندرويد ١٥ (الصوت بيترفض من غير خدمة في المقدمة)، والمكالمة قبل وفي نص كل صوت، وأذان خلص ما يتعادش */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,AudioTest.Am.class})
public class AudioTest extends Sim{
  /** زي أندرويد: مرفوض لو مفيش startForeground حصل (١٥+)، أو والموبايل بيرنّ/في مكالمة. والقديم بياخد LOSS لما الجديد ياخد الصوت */
  @Implements(AudioManager.class) public static class Am extends ShadowAudioManager{static int fg0=0,req=0,refused=0,failNext=0;static android.media.AudioFocusRequest held;
    @Implementation(minSdk=26) protected int requestAudioFocus(android.media.AudioFocusRequest r){req++;int m=getMode();if(failNext>0||(Build.VERSION.SDK_INT>=35&&FgShadow.n==fg0)||m!=AudioManager.MODE_NORMAL){if(failNext>0)failNext--;refused++;return AudioManager.AUDIOFOCUS_REQUEST_FAILED;}held=r;return super.requestAudioFocus(r);}
    @Implementation(minSdk=26) protected int abandonAudioFocusRequest(android.media.AudioFocusRequest r){if(held==r)held=null;return super.abandonAudioFocusRequest(r);}}
  static void lose(int how)throws Exception{android.media.AudioFocusRequest r=Am.held;if(r==null){System.out.println("✗   مفيش صوت ممسوك");return;}java.lang.reflect.Method m=android.media.AudioFocusRequest.class.getDeclaredMethod("getOnAudioFocusChangeListener");m.setAccessible(true);AudioManager.OnAudioFocusChangeListener l=(AudioManager.OnAudioFocusChangeListener)m.invoke(r);if(l!=null)l.onAudioFocusChange(how);}
  AudioManager au;int n=0;void ok(boolean c,String t){n++;if(!c)bad.add(t);}
  void init()throws Exception{String raw=read("new_rp.json");boot(day0(J(raw),11,0));ShadowMediaPlayer.setMediaInfoProvider(ds->new ShadowMediaPlayer.MediaInfo(60000,0));PrayerCore.save(app,raw);au=(AudioManager)app.getSystemService(Context.AUDIO_SERVICE);Am.req=Am.refused=Am.failNext=0;Am.held=null;}
  void send(Intent i){Am.fg0=FgShadow.n;if(Build.VERSION.SDK_INT>=26)app.startForegroundService(i);else app.startService(i);pump();}
  void go(long ms){ShadowLooper.idleMainLooper(ms,TimeUnit.MILLISECONDS);pump();}
  boolean shown(int id){return shadowOf(nm).getNotification(id)!=null;}
  Intent adhan(long at){return new Intent(app,AdhanService.class).putExtra("file","qatami").putExtra("name","الظهر").putExtra("at",at);}
  Intent dh(){return new Intent(app,DhikrService.class).putExtra("t","سبحان الله").putExtra("file","azkar/sabah-hasbiya");}
  Intent az(){return new Intent(app,AzkarService.class).putExtra("k","s").putExtra("at",now());}
  Intent iq(){return new Intent(app,IqamaService.class).putExtra("name","الظهر").putExtra("at",now());}
  boolean on(Class<?> c){Live L=live.get(c.getName());if(L==null)return false;try{java.lang.reflect.Field f=c.getDeclaredField("mp");f.setAccessible(true);return f.get(L.s)!=null;}catch(Exception e){throw new RuntimeException(e);}}
  void quit(){for(Live L:new ArrayList<>(live.values()))L.c.destroy();live.clear();nm.cancelAll();au.setMode(AudioManager.MODE_NORMAL);Am.held=null;PrayerCore.adhanFocus(app,false);}
  void all()throws Exception{init();
    // ١) الترتيب: خدمة في المقدمة ← الصوت ← التشغيل
    long at=now();send(adhan(at));ok(AdhanService.playing&&PrayerCore.adhanFocusHeld()&&Am.refused==0,"الأذان ماسك الصوت من أول طلب (مرفوض "+Am.refused+")");
    // ٢) أوقفه ← نفس الصلاة ما بترجعش
    send(new Intent(app,AdhanService.class).setAction(AdhanService.A_STOP));go(500);send(adhan(at));ok(!AdhanService.playing&&!shown(AdhanService.ID),"أوقفه، وطلب تاني لنفس الصلاة ما عادوش");
    PrayerCore.startAdhan(app,"qatami","الظهر","",false,0,false,at,0);pump();ok(!AdhanService.playing,"ولا طلب الصفحة");quit();
    go(1000);at=now();send(adhan(at));ok(AdhanService.playing,"والصلاة اللي بعدها بتأذّن عادي");quit();
    // الصامت ما بيتسجّلش «خلص»: الصفحة لسه بتعرض شاشة الأذان من غير صوت
    go(1000);at=now();au.setRingerMode(AudioManager.RINGER_MODE_SILENT);send(adhan(at));ok(!AdhanService.playing&&sp().getLong("adhanEnd",0)!=at,"الصامت مش «خلص»");au.setRingerMode(AudioManager.RINGER_MODE_NORMAL);quit();
    // ٣) الصوت اترفض: الأذان شغال، ومش بنقول «ماسك»، وبيتعاد لحد ما يتقبل
    if(Build.VERSION.SDK_INT>=26){go(1000);Am.failNext=3;send(adhan(now()));ok(AdhanService.playing&&!PrayerCore.adhanFocusHeld(),"رفض الصوت: الأذان شغال وما بنقولش إننا ماسكين");go(3000);ok(PrayerCore.adhanFocusHeld(),"والمحاولة بعد الرفض نجحت");quit();}
    // ٤) الموبايل بيرنّ: الأذان ما بيقفش (قرار ١٣٨)
    go(1000);send(adhan(now()));au.setMode(AudioManager.MODE_RINGTONE);go(2000);ok(AdhanService.playing,"الرنّة ما بتقفلش الأذان");quit();
    // ٥) الأذكار والذكر والإقامة: قبل المكالمة، وجوّه المكالمة، ومكالمة في النص، وإشعار بيوطّي بس
    Object[][] R={{"الأذكار",AzkarService.class,AzkarService.ID},{"الذكر المتكرر",DhikrService.class,DhikrService.ID},{"الإقامة",IqamaService.class,IqamaService.ID}};
    for(Object[] r:R){Class<?> c=(Class<?>)r[1];String t=(String)r[0];java.util.function.Supplier<Intent> mk=()->c==AzkarService.class?az():c==DhikrService.class?dh():iq();
      go(1000);send(mk.get());ok(on(c),t+": بيشتغل عادي");if(on(c)&&Build.VERSION.SDK_INT>=26){lose(AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK);go(100);ok(on(c),t+": إشعار بيوطّيه بس");lose(AudioManager.AUDIOFOCUS_LOSS_TRANSIENT);go(100);ok(!on(c),t+": مكالمة في النص بتوقفه");ok(Am.held==null,t+": ساب الصوت");
        if(c==AzkarService.class)ok(shown(AzkarService.ID),"والتذكير فضل");}quit();
      go(1000);au.setMode(AudioManager.MODE_IN_COMMUNICATION);send(mk.get());ok(!on(c),t+": جوّه مكالمة ساكت");if(c!=DhikrService.class)ok(shown((Integer)r[2]),t+": والإشعار وصل");quit();
      if(Build.VERSION.SDK_INT>=26){go(1000);au.setMode(AudioManager.MODE_RINGTONE);send(mk.get());ok(!on(c),t+": والموبايل بيرنّ ساكت");quit();
        go(1000);Am.failNext=1;send(mk.get());ok(on(c),t+": رفض من غير مكالمة ما بيسكّتوش");quit();}}
    // ٦) «باقي كذا» بالصوت جوّه مكالمة
    au.setMode(AudioManager.MODE_IN_CALL);lastSay=null;PrayerCore.speak(app,"p_maghrib,m_10",null);go(200);ok(say()==null,"«باقي عشر دقائق» جوّه مكالمة ساكت");au.setMode(AudioManager.MODE_NORMAL);PrayerCore.speak(app,"p_maghrib,m_10",null);go(200);ok(say()!=null,"ومن غير مكالمة بيتقال");go(10000);
    // ٧) الموبايل اتفتح في دقايق الأذان
    long T=0;JSONArray ev=J(read("new_rp.json")).getJSONArray("ev");for(int i=0;i<ev.length()&&T==0;i++)if(ev.getJSONObject(i).getLong("t")>now()+60000)T=ev.getJSONObject(i).getLong("t");
    sa.getScheduledAlarms().clear();for(ShadowAlarmManager.ScheduledAlarm a:new ArrayList<>(sa.getScheduledAlarms()))am.cancel(a.operation);ShadowLooper.idleMainLooper(T+60000-now(),TimeUnit.MILLISECONDS);while(shadowOf(app).getNextStartedService()!=null);
    app.sendBroadcast(new Intent(Intent.ACTION_BOOT_COMPLETED));ShadowLooper.idleMainLooper();Intent st;boolean direct=false;while((st=shadowOf(app).getNextStartedService())!=null)if(AdhanService.class.getName().equals(st.getComponent().getClassName()))direct=true;
    boolean later=false;for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())if(shadowOf(a.operation).getRequestCode()==7431)later=a.getAlarmClockInfo()!=null;
    if(Build.VERSION.SDK_INT>=35)ok(!direct&&later,"أندرويد ١٥+: بعد فتح الموبايل الأذان بمنبّه مش من BOOT مباشرة");else ok(direct&&!later,"قبل ١٥: زي ما هو");
    System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"الصوت والمكالمات API "+Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n);for(String b:bad)System.out.println("✗   "+b);assertTrue(bad.toString(),bad.isEmpty());}
  Object lastSay;Object say()throws Exception{java.lang.reflect.Field f=PrayerCore.class.getDeclaredField("mp");f.setAccessible(true);return f.get(null);}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
}
