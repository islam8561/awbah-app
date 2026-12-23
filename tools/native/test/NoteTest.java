package com.awbah.app;
import android.app.*;import android.content.*;import android.os.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import java.util.concurrent.TimeUnit;import org.json.*;
/** (مراجعة ٢٢ ديسمبر ٢٠٢٦) الإشعارات المجدولة من الموبايل: الإفطار ما يجيش قبل المغرب ولو بملّي ثانية، والمواعيد الثابتة (منبهات، رسالة اليوم،
 *  ختمة، اشتراك) بعد أسبوع وشهر، والموبايل المقفول، والتطبيق اللي اتفتح واتقفل بسرعة، والصلاة المقفولة، والإسكات */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=android.app.Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class},sdk=34)
public class NoteTest extends Sim{
  int f=0;void ok(boolean c,String t){System.out.println((c?"✓ ":"✗ ")+t);if(!c)f++;}
  @After public void end(){Assert.assertEquals("فيه تجارب فشلت",0,f);}
  long n(String t){int k=0;for(Rec r:log)if(r.kind.equals("NOTE")&&r.info.contains(t))k++;return k;}
  Rec first(String t){for(Rec r:log)if(r.kind.equals("NOTE")&&r.info.contains(t))return r;return null;}
  void to(long t){long d=t-now();if(d>0)ShadowLooper.idleMainLooper(d,TimeUnit.MILLISECONDS);}
  /** منبّه الإشعارات بيوصل دلوقتي (بدري أو متأخر)، من غير ما نستنى معاده */
  void ring(){for(ShadowAlarmManager.ScheduledAlarm a:new ArrayList<>(sa.getScheduledAlarms())){ShadowPendingIntent op=Shadows.shadowOf(a.operation);if(op.isBroadcastIntent()&&PrayerNotes.ACTION.equals(op.getSavedIntent().getAction()))am.cancel(a.operation);}
    app.sendBroadcast(new Intent(app,PrayerReceiver.class).setAction(PrayerNotes.ACTION));PrayerNotes.fire(app);ShadowLooper.idleMainLooper();notes();}
  long armed(){for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms()){ShadowPendingIntent op=Shadows.shadowOf(a.operation);if(op.isBroadcastIntent()&&PrayerNotes.ACTION.equals(op.getSavedIntent().getAction()))return a.getTriggerAtMs();}return 0;}
  /** نفس البيانات، بس كل يوم فيها رمضان (الإفطار والسحور شغالين) */
  static JSONObject ram(String raw)throws Exception{JSONObject d=J(raw);JSONArray m=d.getJSONObject("rx").getJSONArray("m");for(int i=0;i<m.length();i++)m.put(i,9);return d;}
  static long at(JSONObject d,int day,int pr)throws Exception{Calendar c=PrayerCalc.parse(d.getJSONObject("tb").getString("d"),TimeZone.getDefault());c.add(Calendar.DAY_OF_MONTH,day);String k=PrayerCalc.key(c);JSONArray a=d.getJSONArray("days");
    for(int i=0;i<a.length();i++)if(k.equals(a.getJSONObject(i).getString("d")))return a.getJSONObject(i).getJSONArray("p").getJSONArray(pr).getLong(2);throw new Exception("مفيش يوم "+k);}

  @Test public void iftar()throws Exception{JSONObject d=ram(read("new_full.json"));boot(day0(d,9,0));sync(d.toString());int day=0;
    for(long e:new long[]{30001,30000,29999,20000,5000,1000,1}){long mg=at(d,++day,4);runUntil(mg-20*MIN,true);log.clear();
      to(mg-e);ring();   // تنبيه «قبل الأذان» اتأخر ورن قبل المغرب بـe ملّي
      ok(n("حان وقت الإفطار")==0,"منبّه متأخر رن قبل المغرب بـ"+e+" ملّي: الإفطار ما نزلش");
      ok(armed()==mg,"وميعاده متحطوط على المغرب بالظبط ("+(armed()-mg)+")");
      runUntil(mg+30*MIN,true);Rec r=first("حان وقت الإفطار");ok(n("حان وقت الإفطار")==1&&r!=null&&r.at>=mg&&r.at-mg<1000&&r.due==mg,"ونزل مرة واحدة ساعة المغرب");
      ring();ring();ok(n("حان وقت الإفطار")==1,"ومنبّه مكرر ما بينزّلوش تاني");}}

  @Test public void suhoor()throws Exception{JSONObject d=ram(read("new_full.json"));boot(day0(d,9,0));sync(d.toString());long fj=at(d,1,0);runUntil(fj+30*MIN,true);
    Rec r=first("اقترب الفجر");ok(r!=null&&r.at==fj-15*MIN&&r.info.contains("ووقت السحور باقٍ حتى الأذان"),"تنبيه السحور قبل الفجر بربع ساعة وبيقول إن السحور لسه مفتوح: "+r);
    for(Rec x:log)ok(!x.info.contains("انتهى وقت السحور")||x.at>=fj,"ومفيش «انتهى وقت السحور» قبل الفجر");}

  /** كل المواعيد الثابتة بعد ٨ و٣١ و٣٣ يوم من غير فتح (أكتر من ١٠٠ في الأسبوع) */
  @Test public void month()throws Exception{String raw=read("new_full.json");long t0=day0(J(raw),9,0);boot(t0);name="٣٦ يوم من غير فتح";maxWakes=60000;sync(raw);runUntil(t0+36*DAY-10*MIN-1,true);
    Assert.assertEquals("",compare(expected(raw,t0+1000,t0+36*DAY-10*MIN),1000,new ArrayList<>(),new HashSet<>()));
    int w1=0,w5=0;boolean d8=false,d31=false;for(Rec r:log)if(r.kind.equals("NOTE")&&r.info.startsWith("fx|")){if(r.at<t0+7*DAY)w1++;if(r.at>=t0+28*DAY&&r.at<t0+35*DAY)w5++;if(r.info.contains("دواء ١|")){if(r.at>t0+7*DAY&&r.at<t0+9*DAY)d8=true;if(r.at>t0+30*DAY&&r.at<t0+32*DAY)d31=true;}}
    ok(w1>100&&Math.abs(w1-w5)<12,"الأسبوع الأول "+w1+" موعد ثابت، والخامس "+w5);ok(d8&&d31,"دواء الصبح رن اليوم ٨ واليوم ٣١");ok(n("طبيب الأسنان")==1,"موعد لمرة واحدة بعد ٣٣ يوم رن مرة");
    ok(n("مطفأ")==0,"المنبه المقفول ما رنّش");ok(n("اشتراك يقترب من الانتهاء")==1,"الاشتراك مرة واحدة");ok(n("رسالة اليوم من أوبة")==36||n("رسالة اليوم من أوبة")==35,"رسالة اليوم كل يوم: "+n("رسالة اليوم من أوبة"));ok(n("بدأ الآن وقت وردك")>12,"ورد الختمة: "+n("بدأ الآن وقت وردك"));}

  /** التطبيق اتفتح: الصفحة لسه ما قرتش المنبهات (من غير fx) واتقفل بالقوة. المنبهات لازم تفضل */
  @Test public void quick()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,9,0);boot(t0);sync(raw);runUntil(t0+2*DAY,true);
    JSONObject e=J(raw);e.getJSONObject("rx").remove("fx");String c0=e.getJSONObject("rx").getString("c0");Calendar c=PrayerCalc.parse(c0,TimeZone.getDefault());c.add(Calendar.DAY_OF_MONTH,2);JSONObject rx=e.getJSONObject("rx");rx.put("c0",PrayerCalc.key(c));
    for(String k:new String[]{"g","h","m"}){JSONArray a=rx.getJSONArray(k);a.remove(0);a.remove(0);}
    PrayerCore.setForeground(true);sync(e.toString());ok(PrayerCore.load(app).getJSONObject("rx").has("fx"),"المواعيد القديمة فضلت في البيانات");PrayerCore.setForeground(false);   // العملية ماتت من غير onPause
    log.clear();runUntil(t0+10*DAY,true);List<Rec> L=expected(raw,t0+2*DAY+1000,t0+10*DAY-10*MIN);int miss=0;for(Rec r:L)if(r.info.startsWith("fx|")){boolean g=false;for(Rec x:log)if(x.due==r.due&&x.info.equals(r.info))g=true;if(!g){miss++;if(miss<4)System.out.println("  ناقص "+r);}}
    ok(miss==0,"كل المواعيد الثابتة رنّت بعدها بنفس النص والوقت (ناقص "+miss+")");
    // وبعد تبديل الحساب بتروح فاضية: منبهات الأول ما ترنّش
    e.getJSONObject("rx").put("fx",new JSONArray());sync(e.toString());log.clear();runUntil(t0+11*DAY,true);ok(n("fx|")==0,"بعد تبديل الحساب مفيش منبه من الأول");}

  /** الموبايل كان مقفول ٤ ساعات: المنبه اللي فات بينزل مرة واحدة بعد التشغيل، و«قبل الأذان» القديم لأ. وبعد ١٣ ساعة لأ خالص */
  @Test public void off()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,9,0);boot(t0);sync(raw);runUntil(t0+13*HOUR+30*MIN,true);long a=now();   // ١٠:٣٠ م
    for(ShadowAlarmManager.ScheduledAlarm x:new ArrayList<>(sa.getScheduledAlarms()))am.cancel(x.operation);nm.cancelAll();log.clear();
    to(a+9*HOUR);app.sendBroadcast(new Intent(Intent.ACTION_BOOT_COMPLETED));after();runUntil(now()+2000,true);   // ٧:٣٠ ص: فات دواء ٦:٠٠ و٧:٠٧
    ok(n("|دواء ١|")==1&&n("|دواء ٢|")==1,"المنبهات اللي فاتت والموبايل مقفول نزلت مرة واحدة");ok(n("بقي ١٠ دقائق على أذان الفجر")==0&&n("بدأ الثلث الأخير")==0,"وإشعارات الصلاة القديمة ما نزلتش");
    long k=log.size();app.sendBroadcast(new Intent(Intent.ACTION_BOOT_COMPLETED));after();runUntil(now()+2000,true);ok(n("|دواء ١|")==1,"وإعادة تشغيل تانية ما كررتهاش");}

  /** والتطبيق شغال في الخلفية: منبه اتضاف من موبايل تاني لساعة فاتت النهارده ما ينزلش فورًا، وبيرن بكرة */
  @Test public void late()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,15,0);boot(t0);sync(raw);runUntil(t0+10*MIN,true);log.clear();
    JSONObject r=new JSONObject().put("id","al-new").put("h",9).put("m",0).put("w","1111111").put("ti","منبه جديد").put("b","٩:٠٠ ص").put("ch","awbah-alarm").put("go","alarms");d.getJSONObject("rx").getJSONArray("fx").put(r);
    sync(d.toString());runUntil(now()+5*MIN,true);ok(n("منبه جديد")==0,"منبه ٩ الصبح اتضاف الساعة ٣: ما نزلش دلوقتي");runUntil(t0+19*HOUR,true);ok(n("منبه جديد")==1,"ورن تاني يوم مرة");}

  /** السفر (H03): منبه ٦ الصبح بيفضل ٦ الصبح بتوقيت المكان الجديد، رايح شرق أو غرب */
  void fly(String z)throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,9,0);boot(t0);sync(raw);runUntil(t0+3*HOUR,true);log.clear();
    TimeZone.setDefault(TimeZone.getTimeZone(z));app.sendBroadcast(new Intent(Intent.ACTION_TIMEZONE_CHANGED));after();ok(n("fx|")==0,"تغيير المنطقة نفسه ما بينزّلش حاجة");runUntil(now()+3*DAY,true);
    int k=0;for(Rec x:log)if(x.kind.equals("NOTE")&&x.info.contains("|دواء ١|")){k++;Calendar c=Calendar.getInstance();c.setTimeInMillis(x.at);ok(c.get(Calendar.HOUR_OF_DAY)==6&&c.get(Calendar.MINUTE)==0&&x.at==x.due,"دواء ٦ الصبح في "+z+": "+fmt(x.at));}
    ok(k==3,"٣ مرات في ٣ أيام: "+k);}
  @Test public void flyEast()throws Exception{fly("Asia/Tokyo");}
  @Test public void flyWest()throws Exception{fly("America/New_York");}

  /** المنبّه اتأخر والصفحة عرضته: القفل ما ينزّلوش تاني */
  @Test public void shownInApp()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,10,0);boot(t0);sync(raw);long at=t0+HOUR+45*MIN;/* ١١:٤٥ اجتماع أو دواء */
    long due=armed();to(due-30000);PrayerCore.setForeground(true);sync(raw);to(due+20000);log.clear();pause();sync(raw);runUntil(now()+60000,true);boolean dup=false;for(Rec r:log)if(r.kind.equals("NOTE")&&r.due==due)dup=true;ok(!dup,"اللي وقته جه والتطبيق مفتوح ما نزلش بعد القفل ("+fmt(due)+")");}

  /** صلاة مقفولة في الإعدادات: لا أذان ولا إقامة، والباقي عادي (كل تجربة لوحدها، لأن ساعة المحاكي ما بترجعش) */
  void poff(int k)throws Exception{JSONObject d=J(read("new_full.json"));JSONArray ev=d.getJSONArray("ev"),v=d.getJSONObject("rx").getJSONArray("v");
    for(int i=0;i<ev.length();i++)if(k==5||i%5==k)ev.getJSONObject(i).put("v",0);for(int j=0;j<5;j++)if(k==5||j==k)v.put(j,0);
    long t0=day0(d,9,0);boot(t0);sync(d.toString());runUntil(t0+16*DAY,true);String[] N={"الفجر","الظهر","العصر","المغرب","العشاء"};int a=0,q=0,oa=0,oq=0;
    for(Rec r:log){boolean mine=k==5||r.info.startsWith(N[k])||(k==1&&r.info.startsWith("الجمعة"));if(r.kind.equals("ADHAN")){if(mine)a++;else oa++;}if(r.kind.equals("IQAMA")){if(mine)q++;else oq++;}}
    ok(a==0&&q==0,(k==5?"كل الصلوات مقفولة":N[k]+" مقفولة")+": أذان "+a+" وإقامة "+q);if(k<5)ok(oa>=60&&oq>=60,"  والباقي شغال: أذان "+oa+" وإقامة "+oq);}
  @Test public void offFajr()throws Exception{poff(0);}
  @Test public void offDhuhr()throws Exception{poff(1);}
  @Test public void offAsr()throws Exception{poff(2);}
  @Test public void offMaghrib()throws Exception{poff(3);}
  @Test public void offIsha()throws Exception{poff(4);}
  @Test public void offAll()throws Exception{poff(5);}

  /** «إسكات ٣٠ دقيقة»: الإشعار بيوصل من غير صوت ولا اهتزاز، ومن أي زرار كل صوت شغال بيسكت */
  @Test public void mute()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,9,0);boot(t0);sync(raw);long due=armed();to(due-5*MIN);PrayerCore.setMute(app,now()+30*MIN);PrayerCore.hush(app);to(due);
    PrayerNotes.fire(app);boolean seen=false;for(android.service.notification.StatusBarNotification x:nm.getActiveNotifications())if(x.getId()>=7101&&(x.getId()<=7108||x.getId()>=0x10000000)){seen=true;Notification n=x.getNotification();
      ok("silent".equals(n.getGroup())&&n.getGroupAlertBehavior()==Notification.GROUP_ALERT_SUMMARY||n.getGroupAlertBehavior()!=Notification.GROUP_ALERT_ALL,"الإشعار وقت الإسكات صامت (group "+n.getGroup()+" "+n.getGroupAlertBehavior()+")");}
    ok(seen,"والإشعار نفسه وصل");nm.cancelAll();
    PrayerCore.setMute(app,0);to(due+HOUR);sync(raw);due=armed();to(due);PrayerNotes.fire(app);for(android.service.notification.StatusBarNotification x:nm.getActiveNotifications())if(x.getId()>=7101&&(x.getId()<=7108||x.getId()>=0x10000000))ok(x.getNotification().getGroupAlertBehavior()==Notification.GROUP_ALERT_ALL,"وبعد الإسكات بصوته");nm.cancelAll();
    // الأذكار شغالة
    app.startForegroundService(new Intent(app,AzkarService.class).putExtra("k","s").putExtra("test",true));pump();AzkarService z=AzkarService.inst;ok(z!=null&&z.mp!=null,"الأذكار شغالة");PrayerCore.hush(app);pump();ok(AzkarService.inst==null&&(z==null||z.mp==null),"الإسكات وقّف صوتها");
    boolean st=false;for(android.service.notification.StatusBarNotification x:nm.getActiveNotifications())if(x.getId()==AzkarService.ID)st=true;ok(st,"وتذكيرها فضل");
    // الإقامة شغالة
    app.startForegroundService(new Intent(app,IqamaService.class).putExtra("name","العصر").putExtra("at",now()));pump();IqamaService q=IqamaService.inst;ok(q!=null&&q.mp!=null,"الإقامة شغالة");PrayerCore.hush(app);pump();ok(IqamaService.inst==null&&(q==null||q.mp==null),"الإسكات وقّفها");
    // الأذان شغال
    app.startForegroundService(new Intent(app,AdhanService.class).putExtra("file","qatami").putExtra("name","العصر").putExtra("test",true));pump();ok(AdhanService.playing,"الأذان شغال");PrayerCore.hush(app);pump();ok(!AdhanService.playing,"الإسكات وقّفه");
    // ومن غير حاجة شغالة: مفيش خدمة بتتفتح ومفيش كراش
    PrayerCore.hush(app);ok(Shadows.shadowOf(app).getNextStartedService()==null,"من غير صوت شغال ما بيفتحش خدمة");}
}
