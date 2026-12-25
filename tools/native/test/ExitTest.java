package com.awbah.app;
import android.app.*;import android.content.*;import android.media.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import java.util.concurrent.TimeUnit;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** كل طرق نهاية الأذان والإقامة: الإشعار بيظهر الأول دايمًا، والسبب مكتوب صح، ومفيش صوت أو إشعار بيفضل */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class})
public class ExitTest extends Sim{
  JSONObject d;long T;AudioManager au;
  void init()throws Exception{String raw=read("new_full.json");d=J(raw);long t0=day0(d,9,0);boot(t0);ShadowMediaPlayer.setMediaInfoProvider(ds->new ShadowMediaPlayer.MediaInfo(200000,0));PrayerCore.save(app,raw);au=(AudioManager)app.getSystemService(Context.AUDIO_SERVICE);
    JSONArray ev=d.getJSONArray("ev");for(int i=0;i<ev.length();i++)if(ev.getJSONObject(i).getLong("t")>t0){T=ev.getJSONObject(i).getLong("t");break;}
    ShadowLooper.idleMainLooper(T-now(),TimeUnit.MILLISECONDS);}
  Intent it(long at,boolean fajr,long cut,String file){return new Intent(app,AdhanService.class).putExtra("file",file).putExtra("name","الظهر").putExtra("at",at).putExtra("fajr",fajr).putExtra("cut",cut);}
  void send(Intent i){if(android.os.Build.VERSION.SDK_INT>=26)app.startForegroundService(i);else app.startService(i);pump();}
  void go(long ms){ShadowLooper.idleMainLooper(ms,TimeUnit.MILLISECONDS);pump();}
  String why()throws Exception{String s=PrayerCore.adhanLog(app);return s.isEmpty()?"(فاضي)":J(s).getString("why");}
  boolean shown(int id){return shadowOf(nm).getNotification(id)!=null;}
  int n=0;void ok(boolean c,String t)throws Exception{n++;if(!c){System.out.println("✗ API "+android.os.Build.VERSION.SDK_INT+" "+t+" (why="+why()+", playing="+AdhanService.playing+")");bad.add(t);}}
  void clean(){Live L=live.get(AdhanService.class.getName());if(L!=null){((AdhanService)L.s).stop("button");pump();}sp().edit().remove("adhanAt").remove("adhanEnd").remove("adhanLog").apply();au.setRingerMode(AudioManager.RINGER_MODE_NORMAL);au.setMode(AudioManager.MODE_NORMAL);PrayerCore.setMute(app,0);}
  void idle(String t)throws Exception{ok(!AdhanService.playing&&AdhanService.mp==null&&!shown(AdhanService.ID)&&!PrayerCore.adhanFocusHeld()&&!live.containsKey(AdhanService.class.getName()),t+": كله اتقفل");}
  void all()throws Exception{init();
    send(it(T,false,0,"qatami"));ok(AdhanService.playing&&shown(AdhanService.ID)&&why().isEmpty()&&AdhanService.playingAt==T,"بداية عادية");go(199000);ok(AdhanService.playing,"لسه شغال قبل الآخر");go(3000);ok(why().equals("end"),"نهاية عادية");idle("نهاية");clean();
    send(it(now(),false,0,"qatami"));go(5000);send(new Intent(app,AdhanService.class).setAction(AdhanService.A_STOP));ok(why().equals("button"),"زر الإيقاف");idle("زر");clean();
    send(it(now(),false,0,"qatami"));go(5000);send(new Intent(app,AdhanService.class).setAction(AdhanService.A_DELETE));ok(why().equals("delete"),"شيل الإشعار");idle("شيل");clean();
    PrayerCore.setMute(app,now()+HOUR);send(it(now(),false,0,"qatami"));ok(why().equals("muted")&&!AdhanService.playing,"إسكات ٣٠ دقيقة");idle("إسكات");clean();
    au.setRingerMode(AudioManager.RINGER_MODE_SILENT);send(it(now(),false,0,"qatami"));ok(why().equals("silent"),"صامت");idle("صامت");clean();
    au.setRingerMode(AudioManager.RINGER_MODE_VIBRATE);send(it(now(),true,0,"fajr-makkah"));ok(why().equals("silent"),"اهتزاز (حتى الفجر)");idle("اهتزاز");clean();
    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY);send(it(now(),false,0,"qatami"));ok(why().equals("silent"),"عدم الإزعاج غير الفجر");clean();
    send(it(now(),true,0,"fajr-makkah"));ok(AdhanService.playing,"عدم الإزعاج والفجر بيشتغل");clean();
    JSONObject d2=J(d.toString());d2.put("fdnd",false);PrayerCore.save(app,d2.toString());send(it(now(),true,0,"fajr-makkah"));ok(why().equals("silent"),"الفجر مع قفل الاستثناء");clean();PrayerCore.save(app,d.toString());nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL);
    au.setMode(AudioManager.MODE_IN_CALL);send(it(now(),false,0,"qatami"));ok(why().equals("call")&&!AdhanService.playing,"مكالمة قبل الأذان");idle("مكالمة");clean();
    send(it(now(),false,0,"qatami"));go(4000);au.setMode(AudioManager.MODE_IN_COMMUNICATION);go(1000);ok(why().equals("call"),"مكالمة في نص الأذان");idle("مكالمة في النص");clean();
    send(it(now(),false,0,"qatami"));go(4000);au.setMode(AudioManager.MODE_RINGTONE);go(2000);ok(AdhanService.playing,"رنّة بس ما بتوقفوش");clean();
    // متأخر أكتر من ٤ دقايق: سطر آخر أذان الحقيقي يفضل، ومفيش إشعار
    send(it(now(),false,0,"qatami"));go(2000);send(new Intent(app,AdhanService.class).setAction(AdhanService.A_STOP));String before=PrayerCore.adhanLog(app);send(it(now()-5*MIN,false,0,"qatami"));ok(before.equals(PrayerCore.adhanLog(app)),"المتأخر ما بيمسحش السطر");idle("متأخر");clean();
    au.setStreamVolume(AudioManager.STREAM_ALARM,3,0);send(it(now(),false,0,"qatami"));go(3000);au.setStreamVolume(AudioManager.STREAM_ALARM,2,0);go(1000);ok(why().equals("volume"),"زر الصوت");idle("زر الصوت");clean();
    send(it(now(),false,0,"qatami"));go(3000);au.setStreamVolume(AudioManager.STREAM_RING,1,0);au.setStreamVolume(AudioManager.STREAM_MUSIC,1,0);go(1500);ok(AdhanService.playing,"صوت الرنة والوسائط ما بيوقفوش الأذان");clean();
    send(it(now(),false,0,"no-such-voice"));ok(AdhanService.playing,"صوت مش موجود بيرجع للافتراضي");clean();
    send(it(now(),false,0,"custom/d-zzz"));ok(AdhanService.playing,"صوت متنزّل مش موجود بيرجع للافتراضي");clean();
    send(it(now(),false,27750,"qatami"));go(26000);ok(AdhanService.playing,"المختصر لسه شغال عند ٢٦");go(4000);ok(why().equals("short"),"المختصر وقف");ok(Math.abs(J(PrayerCore.adhanLog(app)).getLong("dur")-27)<=2,"مدة المختصر "+J(PrayerCore.adhanLog(app)).getLong("dur"));idle("مختصر");clean();
    send(it(now(),false,29000,"no-such-voice"));Live L=live.get(AdhanService.class.getName());ok(((AdhanService)L.s).cut==27750,"قصة الصوت الافتراضي");clean();
    // نفس الأذان يتطلب مرتين: ما يتعادش
    long at=now();send(it(at,false,0,"qatami"));Object m=AdhanService.mp;go(500);send(it(at,false,0,"qatami"));ok(m==AdhanService.mp&&AdhanService.playing,"طلب تاني لنفس الأذان");
    PrayerCore.startAdhan(app,"qatami","الظهر","",false,0,false,at,0);pump();ok(m==AdhanService.mp,"وطلب الصفحة كمان");clean();
    // أذان تجريبي شغال والحقيقي جه: الحقيقي ياخد مكانه
    send(new Intent(app,AdhanService.class).putExtra("file","qatami").putExtra("title","أذان تجريبي").putExtra("test",true));ok(AdhanService.playing&&AdhanService.playingAt==0,"تجريبي");m=AdhanService.mp;go(1000);at=now();send(it(at,false,0,"qatami"));ok(AdhanService.playing&&AdhanService.mp!=m&&AdhanService.playingAt==at&&!J(PrayerCore.adhanLog(app)).getBoolean("test"),"الحقيقي بدل التجريبي");clean();
    // التجريبي مع «إسكات» بيشتغل، ومع الصامت لأ
    PrayerCore.setMute(app,now()+HOUR);send(new Intent(app,AdhanService.class).putExtra("file","qatami").putExtra("test",true));ok(AdhanService.playing,"تجريبي مع الإسكات");clean();
    send(it(now(),false,0,"qatami"));go(2000);L=live.remove(AdhanService.class.getName());L.c.destroy();ok(why().equals("killed")&&!AdhanService.playing&&!PrayerCore.adhanFocusHeld(),"النظام قفل الخدمة");clean();
    // إشعار بصوت فوق الأذان: بيوطّى بس
    send(it(now(),false,0,"qatami"));go(1000);ok(PrayerCore.adhanFocusHeld(),"ماسك الصوت");clean();
    // مستقبِل: لو أندرويد رفض الخدمة الأمامية، الصوت شغال والإشعار ظاهر
    {org.robolectric.android.controller.ServiceController<AdhanService> c=Robolectric.buildService(AdhanService.class).create();shadowOf(c.get()).setThrowInStartForeground(new IllegalStateException("not allowed"));c.get().onStartCommand(it(now(),false,0,"qatami"),0,1);
      ok(AdhanService.playing&&shown(AdhanService.ID),"رفض الخدمة الأمامية: الصوت والإشعار");c.get().stop("button");ok(!shown(AdhanService.ID),"والإيقاف بيشيله");c.destroy();}clean();
    // منبّه من غير ملف
    send(new Intent(app,AdhanService.class));ok(!AdhanService.playing,"من غير ملف");idle("من غير ملف");
    // الإقامة
    ShadowMediaPlayer.setMediaInfoProvider(ds->new ShadowMediaPlayer.MediaInfo(12000,0));Intent iq=new Intent(app,IqamaService.class).putExtra("name","العصر").putExtra("at",now());send(iq);ok(shown(IqamaService.ID),"الإقامة ظهرت");go(13000);ok(!shown(IqamaService.ID)&&!live.containsKey(IqamaService.class.getName()),"وراحت مع آخر الصوت");
    au.setRingerMode(AudioManager.RINGER_MODE_SILENT);send(new Intent(app,IqamaService.class).putExtra("name","العصر").putExtra("at",now()));ok(shown(IqamaService.ID)&&((IqamaService)live.get(IqamaService.class.getName()).s).mp==null,"إقامة والموبايل صامت: إشعار من غير صوت");go(13000);ok(!shown(IqamaService.ID),"وبيروح بعد ١٢ ثانية");au.setRingerMode(AudioManager.RINGER_MODE_NORMAL);
    send(new Intent(app,IqamaService.class).putExtra("name","العصر").putExtra("at",now()-6*MIN));ok(!shown(IqamaService.ID),"إقامة متأخرة");PrayerCore.foreground=true;send(new Intent(app,IqamaService.class).putExtra("name","العصر").putExtra("at",now()));ok(!shown(IqamaService.ID),"إقامة والتطبيق مفتوح");PrayerCore.foreground=false;
    // ينتهي اختبار الإقامة داخل فترة الهدوء. تنبيه متأخر يصل هنا لا يتكلم ثم يُستأنف مرة واحدة.
    long quietUntil = PrayerCore.afterPrayer(d, now());
    ok(quietUntil > now(), "وقت الاختبار داخل الصلاة");
    send(new Intent(app,AzkarService.class).putExtra("k","s").putExtra("at",now()));
    ok(!shown(AzkarService.ID) && !live.containsKey(AzkarService.class.getName()), "سكون الأذكار أثناء الصلاة");
    ok(sp().getLong("azLater",0)==quietUntil,"التأجيل لنهاية فترة الهدوء");
    Intent afterPrayer = null;
    for (ShadowAlarmManager.ScheduledAlarm alarm : sa.getScheduledAlarms()) {
      Intent i = shadowOf(alarm.operation).getSavedIntent();
      if (i.getLongExtra("once",0)==quietUntil && alarm.getTriggerAtMs()==quietUntil) afterPrayer=new Intent(i);
    }
    assertNotNull("منبّه الأذكار بعد الصلاة",afterPrayer);
    go(quietUntil - now());
    send(afterPrayer);
    ok(shown(AzkarService.ID) && sp().getLong("azLater",0)==0,"عودة الأذكار بعد الصلاة");
    go(13000);
    Notification z=shadowOf(nm).getNotification(AzkarService.ID);
    ok(z!=null && z.actions!=null && z.actions.length==1 && "تأجيل ٣٠ دقيقة".contentEquals(z.actions[0].title)
        && !live.containsKey(AzkarService.class.getName()),"بعد الصوت يظل التأجيل وحده دون زر الإيقاف");
    nm.cancel(AzkarService.ID);
    send(new Intent(app,AzkarService.class).putExtra("k","m").putExtra("at",now()));go(2000);send(new Intent(app,AzkarService.class).setAction(AzkarService.A_STOP));ok(!shown(AzkarService.ID)&&!live.containsKey(AzkarService.class.getName()),"إيقاف صوت الأذكار");
    // والموبايل صامت: التذكير بيوصل ويفضل، ومن غير صوت
    au.setRingerMode(AudioManager.RINGER_MODE_SILENT);send(new Intent(app,AzkarService.class).putExtra("k","s").putExtra("at",now()));ok(shown(AzkarService.ID)&&!live.containsKey(AzkarService.class.getName()),"الأذكار والموبايل صامت: التذكير بيفضل");z=shadowOf(nm).getNotification(AzkarService.ID);ok(z!=null&&(z.flags&Notification.FLAG_ONLY_ALERT_ONCE)!=0,"من غير اهتزاز تاني");nm.cancel(AzkarService.ID);au.setRingerMode(AudioManager.RINGER_MODE_NORMAL);
    System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"نهايات الأذان والإقامة والأذكار API "+android.os.Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n+" "+bad);assertTrue(bad.toString(),bad.isEmpty());}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=29) public void a29()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
}
