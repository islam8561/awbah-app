package com.awbah.app;
import android.content.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import org.json.*;
/** حياة عادية: فتح وقفل عشوائي (وكمان في آخر ثواني قبل الحدث)، إعادة تشغيل، تحديث من ١٦٨، ساعة كانت سابقة، منبّهات غير دقيقة */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=android.app.Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class})
public class LifeTest extends Sim{
  /** فتح التطبيق: MainActivity.onResume ثم مزامنة، وبعد مدة onPause ثم مزامنة */
  void open(String raw,long dur){PrayerCore.foreground=true;sync(raw);long end=now()+dur;runUntil(end,false);pause();sync(raw);}
  void opens(String f,int sdk,int days,long seed)throws Exception{String raw=read("new_"+f+".json");long t0=day0(J(raw),9,0);boot(t0);rnd=new Random(seed);name="فتح عشوائي "+f+" "+days+" يوم";sync(raw);
    List<Rec> exp=expected(raw,t0+1000,t0+days*DAY-10*MIN);List<long[]> win=new ArrayList<>();long end=t0+days*DAY;
    // نص الفتحات عشوائي، والنص التاني لازق في حدث: من ٨ ثواني قبله لحد ٢ ثانية بعده
    TreeSet<Long> at=new TreeSet<>();for(int i=0;i<days*4;i++)at.add(t0+60000+(long)(rnd.nextDouble()*(end-t0-HOUR)));for(int i=0;i<days*5;i++){Rec r=exp.get(rnd.nextInt(exp.size()));at.add(r.at-8000+(long)(rnd.nextDouble()*10000));}
    for(long a:at){if(a<=now()||a>=end-HOUR)continue;runUntil(a,true);long s=now();long dur=rnd.nextInt(3)==0?(long)(rnd.nextDouble()*4000)+500:(long)(rnd.nextDouble()*20*MIN);open(raw,dur);win.add(new long[]{s,now()});}
    runUntil(end-10*MIN-1,true);
    String r=compare(exp,1000,win,new HashSet<>(Arrays.asList("NOTE","IQAMA")));Assert.assertEquals("",r);System.out.println("✓   فتحات "+win.size());}
  @Test @Config(sdk=34) public void open34()throws Exception{opens("full",34,16,1);}
  @Test @Config(sdk=29) public void open29()throws Exception{opens("full_plainiq",29,10,2);}
  @Test @Config(sdk=34) public void reboot()throws Exception{String raw=read("new_full.json");long t0=day0(J(raw),9,0);boot(t0);name="إعادة تشغيل كل شوية";rnd=new Random(5);sync(raw);int days=12;long end=t0+days*DAY;List<Rec> exp=expected(raw,t0+1000,end-10*MIN);List<long[]> off=new ArrayList<>();
    for(int i=0;i<days*2;i++){runUntil(t0+i*DAY/2+(long)(rnd.nextDouble()*DAY/2*0.9),true);
      // قفل الموبايل: كل المنبّهات بتروح والخدمات بتموت، وبعد شوية BOOT_COMPLETED
      long a=now();for(ShadowAlarmManager.ScheduledAlarm x:new ArrayList<>(sa.getScheduledAlarms()))am.cancel(x.operation);for(Live L:new ArrayList<>(live.values()))L.c.destroy();live.clear();AdhanService.playing=false;AdhanService.playingAt=0;AdhanService.mp=null;nm.cancelAll();
      android.os.SystemClock.sleep(1);long down=(long)(30000+rnd.nextDouble()*8*MIN);ShadowLooper.idleMainLooper(down,java.util.concurrent.TimeUnit.MILLISECONDS);long b=now();
      app.sendBroadcast(new Intent(Intent.ACTION_BOOT_COMPLETED));after();off.add(new long[]{a-1000,b+1000});}
    runUntil(end-10*MIN-1,true);
    // المواعيد الثابتة (منبه، دواء…) اللي وقعت والموبايل مقفول بتنزل مرة واحدة أول ما يفتح
    int lf=0;for(Iterator<Rec> it=exp.iterator();it.hasNext();){Rec e=it.next();if(!e.info.startsWith("fx|"))continue;for(long[] w:off)if(e.at>=w[0]&&e.at<=w[1]){int k=0;for(Iterator<Rec> l=log.iterator();l.hasNext();){Rec r=l.next();if(r.due==e.due&&r.info.equals(e.info)){k++;Assert.assertTrue("متأخر عن الفتح: "+r,r.at<=w[1]+1000);l.remove();}}
      Assert.assertEquals("موعد ثابت وقع والموبايل مقفول: "+e,1,k);lf++;it.remove();break;}}System.out.println("✓   مواعيد ثابتة وقعت والموبايل مقفول ونزلت بعد الفتح: "+lf);
    // اللي وقع والموبايل مقفول: الأذان بيلحق لو أقل من ٤ دقايق، والإشعارات لو أقل من ١٠؛ المهم مفيش ضياع بره الفترة دي ولا تكرار
    Assert.assertEquals("",compare(exp,1000,off,new HashSet<>(Arrays.asList("NOTE","IQAMA","ADHAN","AZK","SPEAK"))));}
  @Test @Config(sdk=34) public void upgrade()throws Exception{String o=read("old_full.json"),n=read("new_full.json");long t0=day0(J(n),9,0);boot(t0);name="تحديث من ١٦٨";
    // بيانات ١٦٨ من غير rx: الأذان والإقامة والأذكار مكمّلين، ومن غير إشعارات من الموبايل (كانت من Capacitor)
    PrayerCore.save(app,o);app.sendBroadcast(new Intent(Intent.ACTION_MY_PACKAGE_REPLACED));after();runUntil(t0+3*DAY-10*MIN-1,true);
    List<Rec> e=expected(o,t0+1000,t0+3*DAY-10*MIN);String r=compare(e,1000,new ArrayList<>(),new HashSet<>());Assert.assertEquals("",r);
    // أول فتح بعد التحديث: من هنا الموبايل بيكمّل بنفسه
    log.clear();long t1=now();PrayerCore.foreground=true;sync(n);runUntil(now()+5*MIN,false);pause();sync(n);long t2=now();runUntil(t1+16*DAY-10*MIN-1,true);name="بعد أول فتح";
    r=compare(expected(n,t1+1000,t1+16*DAY-10*MIN),1000,Collections.singletonList(new long[]{t1,t2}),new HashSet<>(Arrays.asList("NOTE","IQAMA")));Assert.assertEquals("",r);}
  @Test @Config(sdk=34) public void clock()throws Exception{String raw=read("new_rp.json");long t0=day0(J(raw),9,0);boot(t0);name="ساعة كانت سابقة يومين واتظبطت";
    sp().edit().putLong("noteLast",t0+2*DAY).putLong("rpNext",t0+2*DAY).putString("rpSig","98|15").putLong("adhanAt",t0+2*DAY).apply();
    PrayerCore.save(app,raw);app.sendBroadcast(new Intent("android.intent.action.TIME_SET"));after();runUntil(t0+DAY-10*MIN-1,true);
    String r=compare(expected(raw,t0+1000,t0+DAY-10*MIN),1000,new ArrayList<>(),new HashSet<>());int dh=0;for(Rec x:log)if(x.kind.equals("DHIKR"))dh++;System.out.println("✓   ذكر متكرر اتشغّل "+dh);Assert.assertEquals("",r);Assert.assertTrue("ذكر "+dh,dh>30);}
  @Test @Config(sdk=34) public void inexact()throws Exception{String raw=read("new_full.json");long t0=day0(J(raw),9,0);boot(t0);name="منبّهات غير دقيقة (تأخير لحد ٩ دقايق)";inexactDelay=9*MIN;sync(raw);runUntil(t0+6*DAY-10*MIN-1,true);
    // «بقي كذا على الأذان» بالصوت مالوش معنى متأخر، فمش في المقارنة. الباقي كله بيوصل، وأقصى تأخير هو تأخير الهاتف نفسه. (كان هنا سطر بيمسح أي نتيجة فيها SPEAK، فالتجربة ما كانتش بتفشل أبدًا)
    long to=t0+6*DAY-20*MIN;log.removeIf(x->x.kind.equals("SPEAK")||x.due>=to);List<Rec> e=expected(raw,t0+1000,to);e.removeIf(x->x.kind.equals("SPEAK"));Assert.assertEquals("",compare(e,9*MIN+1000,new ArrayList<>(),new HashSet<>()));}
}
