package com.awbah.app;
import android.app.*;import android.content.*;import android.media.*;import android.os.*;import android.Manifest;
import org.json.*;import org.robolectric.*;import org.robolectric.android.controller.ServiceController;import org.robolectric.shadows.*;
import java.nio.file.*;import java.util.*;import java.util.concurrent.TimeUnit;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** محاكاة موبايل: كود Java الحقيقي، والمنبّهات بتتنفّذ بالترتيب والوقت بيتقدّم زي ما أندرويد بيعمل */
abstract class Sim{
  static final long MIN=60000L,HOUR=3600000L,DAY=86400000L;
  Application app;ShadowAlarmManager sa;NotificationManager nm;AlarmManager am;
  static final class Rec{String kind;long due,at;String info;Rec(String k,long d,long a,String i){kind=k;due=d;at=a;info=i;}
    public String toString(){return kind+" due="+fmt(due)+" at="+fmt(at)+(at-due!=0?" (+"+(at-due)+"ms)":"")+" "+info;}}
  final List<Rec> log=new ArrayList<>();final List<String> bad=new ArrayList<>();
  static final class Live{ServiceController<? extends Service> c;Service s;}
  final Map<String,Live> live=new LinkedHashMap<>();int sid=0;long spoken=0;Object lastMp=null;int maxWakes=6000;int wakes=0,steps=0;
  /** أقصى تأخير للمنبّهات غير الدقيقة (٠ = كله دقيق) */ long inexactDelay=0;Random rnd=new Random(7);final Map<ShadowAlarmManager.ScheduledAlarm,Long> delay=new IdentityHashMap<>();
  static String fmt(long t){java.text.SimpleDateFormat f=new java.text.SimpleDateFormat("MM-dd HH:mm:ss",Locale.US);return f.format(new Date(t));}
  static String read(String n)throws Exception{return new String(Files.readAllBytes(Paths.get(System.getProperty("sim.data"),n)),"UTF-8");}
  long now(){return System.currentTimeMillis();}
  static JSONObject J(String s)throws Exception{return new JSONObject(s);}
  /** يوم المزامنة (tb.d، لأن البيانات بقت تبدأ من امبارح) الساعة ٠٩:٠٠ أو الوقت المطلوب */
  static long day0(JSONObject d,int h,int m)throws Exception{Calendar c=PrayerCalc.parse(d.getJSONObject("tb").getString("d"),TimeZone.getDefault());c.set(Calendar.HOUR_OF_DAY,h);c.set(Calendar.MINUTE,m);c.set(Calendar.SECOND,0);c.set(Calendar.MILLISECOND,0);return c.getTimeInMillis();}
  void boot(long t0){
    TimeZone.setDefault(TimeZone.getTimeZone("Africa/Cairo"));app=(Application)RuntimeEnvironment.getApplication();
    assertTrue(SystemClock.setCurrentTimeMillis(t0));am=(AlarmManager)app.getSystemService(Context.ALARM_SERVICE);sa=shadowOf(am);nm=(NotificationManager)app.getSystemService(Context.NOTIFICATION_SERVICE);
    if(Build.VERSION.SDK_INT>=33)shadowOf(app).grantPermissions(Manifest.permission.POST_NOTIFICATIONS);
    ShadowAlarmManager.setCanScheduleExactAlarms(true);ShadowAlarmManager.setAutoSchedule(false);
    ShadowMediaPlayer.setMediaInfoProvider(ds->new ShadowMediaPlayer.MediaInfo(40000,0));
    AdhanService.playing=false;AdhanService.playingAt=0;AdhanService.mp=null;PrayerCore.foreground=false;MediaService.playing=false;DhikrService.inst=null;
    channels();
    // Robolectric ما بيسجّلش مستقبلات التطبيق نفسه من الـmanifest، فبنسجّل PrayerReceiver بنفس الأكشنز اللي في manifest-application.xml
    IntentFilter f=new IntentFilter();for(String a:new String[]{Intent.ACTION_BOOT_COMPLETED,Intent.ACTION_MY_PACKAGE_REPLACED,"android.intent.action.TIME_SET",Intent.ACTION_TIMEZONE_CHANGED,Intent.ACTION_DATE_CHANGED})f.addAction(a);
    androidx.core.content.ContextCompat.registerReceiver(app,new PrayerReceiver(),f,androidx.core.content.ContextCompat.RECEIVER_EXPORTED);}
  /** قنوات الصفحة (awbah-pre…) اللي natCh بيعملها من الـJS */
  void channels(){if(Build.VERSION.SDK_INT<26)return;for(String k:new String[]{"awbah-pre","awbah-alarm","awbah-salat","awbah-sunrise","awbah-r-duha","awbah-r-qiyam","awbah-r-kahf","awbah-r-wird","awbah-daily","awbah-sub","awbah-fajr","awbah-adhan"})for(String x:new String[]{"","-snd","-vib","-mute"})nm.createNotificationChannel(new NotificationChannel(k+x,k,NotificationManager.IMPORTANCE_HIGH));}
  /** زي AwbahNativePlugin.sync بالحرف */
  void sync(String data){PrayerNotes.settle(app,now());PrayerCore.save(app,data);PrayerCore.refresh(app);after();}
  /** زي MainActivity.onPause */
  void pause(){PrayerNotes.seen(app,now());PrayerCore.setForeground(false);}
  void after(){ShadowLooper.idleMainLooper();pump();notes();statusOk();}
  SharedPreferences sp(){return app.getSharedPreferences(PrayerCore.PREFS,0);}
  void advance(long t){long d=t-now();if(d>0)ShadowLooper.idleMainLooper(d,TimeUnit.MILLISECONDS);else ShadowLooper.idleMainLooper();pump();notes();}
  long trig(ShadowAlarmManager.ScheduledAlarm a){long t=a.getTriggerAtMs();if(inexactDelay>0&&a.getAlarmClockInfo()==null){Long x=delay.get(a);if(x==null){x=(long)(rnd.nextDouble()*inexactDelay);delay.put(a,x);}t+=x;}return t;}
  static boolean wakeup(ShadowAlarmManager.ScheduledAlarm a){return a.getType()==AlarmManager.RTC_WAKEUP||a.getType()==AlarmManager.ELAPSED_REALTIME_WAKEUP;}
  void runUntil(long end,boolean asleep){int same=0;long lastT=-1;
    while(true){long tw=Long.MAX_VALUE;for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())if(!asleep||wakeup(a))tw=Math.min(tw,trig(a));
      if(tw>end){advance(end);return;}
      if(tw>now())advance(tw);wakes++;
      if(System.getProperty("sim.trace")!=null||wakes>maxWakes-40){StringBuilder b=new StringBuilder("✓ wake "+wakes+" "+fmt(now())+"."+(now()%1000)+":");for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())if(trig(a)<=now())b.append(" ["+shadowOf(a.operation).getRequestCode()+" "+shadowOf(a.operation).getSavedIntent().getAction()+" t="+fmt(a.getTriggerAtMs())+" type "+a.getType()+"]");System.out.println(b);}
      if(wakes>maxWakes){bad.add("صحيان كتير جدًا: "+wakes+" لحد "+fmt(now()));return;}
      if(now()==lastT){if(++same>12){bad.add("دوّامة منبّهات عند "+fmt(now()));return;}}else{same=0;lastT=now();}
      deliver();}}
  void deliver(){List<ShadowAlarmManager.ScheduledAlarm> due=new ArrayList<>();for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())if(trig(a)<=now())due.add(a);
    Collections.shuffle(due,rnd);due.sort((a,b)->Long.compare(a.getTriggerAtMs(),b.getTriggerAtMs()));   // نفس الوقت = أي ترتيب
    for(ShadowAlarmManager.ScheduledAlarm a:due){steps++;if(!sa.getScheduledAlarms().contains(a))continue;ShadowPendingIntent op=shadowOf(a.operation);
      // أندرويد بينسخ الـIntent لحظة الإرسال (PendingIntentRecord.sendInner)، فتحديث الـextras بعدها ما بيلمسش اللي اتبعت
      Intent copy=new Intent(op.getSavedIntent());am.cancel(a.operation);if(op.isBroadcastIntent())app.sendBroadcast(copy);else if(Build.VERSION.SDK_INT>=26)app.startForegroundService(copy);else app.startService(copy);}
    if(rnd.nextBoolean())pump();   // الخدمة ممكن توصل قبل البث أو بعده
    after();}
  @SuppressWarnings({"unchecked","rawtypes"})
  void pump(){Intent i;ShadowApplication sh=shadowOf(app);
    while((i=sh.getNextStartedService())!=null){String cn=i.getComponent().getClassName();Live L=live.get(cn);
      if(L!=null&&shadowOf(L.s).isStoppedBySelf()){L.c.destroy();live.remove(cn);L=null;}
      if(L==null){L=new Live();try{L.c=Robolectric.buildService((Class)Class.forName(cn),i);}catch(Exception e){throw new RuntimeException(e);}L.c.create();L.s=L.c.get();live.put(cn,L);}
      boolean stopAct=i.getAction()!=null&&i.getAction().endsWith("_STOP");
      int fg0=FgShadow.n;boolean was=shadowOf(L.s).getLastForegroundNotification()!=null;L.s.onStartCommand(i,0,++sid);
      if(!stopAct&&!was&&FgShadow.n==fg0)bad.add("خدمة وقفت قبل startForeground: "+cn+" عند "+fmt(now()));
      started(L.s,i);}
    for(Iterator<Live> it=live.values().iterator();it.hasNext();){Live L=it.next();if(shadowOf(L.s).isStoppedBySelf()){L.c.destroy();it.remove();}}
    long s=sp().getLong("spoken",0);if(s!=spoken){spoken=s;log.add(new Rec("SPEAK",s,now(),""));}}
  void started(Service s,Intent i){long at=i.getLongExtra("at",0);
    if(s instanceof AdhanService){if(AdhanService.playing&&AdhanService.mp!=lastMp){lastMp=AdhanService.mp;if(at==0)at=sp().getLong("adhanAt",0);log.add(new Rec("ADHAN",at,now(),((AdhanService)s).name+"|"+((AdhanService)s).file));}}
    else if(s instanceof IqamaService){if(((IqamaService)s).mp!=null)log.add(new Rec("IQAMA",at,now(),((IqamaService)s).name));}
    else if(s instanceof AzkarService){if(((AzkarService)s).mp!=null)log.add(new Rec("AZK",at,now(),i.getStringExtra("k")));}
    else if(s instanceof DhikrService){if(((DhikrService)s).mp!=null)log.add(new Rec("DHIKR",at,now(),i.getStringExtra("file")));}}
  /** إشعارات الصلاة (٧١٠١–٧١٠٩) والمواعيد الثابتة (٠x١٠٠٠٠٠٠٠ وفوق): بتتسجّل وتتشال، كأن المستخدم شافها */
  void notes(){for(android.service.notification.StatusBarNotification x:nm.getActiveNotifications()){int id=x.getId();boolean fx=id>=0x10000000;if(!fx&&(id<7101||id>7109))continue;Notification n=x.getNotification();
      log.add(new Rec("NOTE",n.when,now(),(fx?PrayerNotes.FX:PrayerNotes.KINDS[id-7101])+"|"+n.extras.getCharSequence(Notification.EXTRA_TITLE)+"|"+n.extras.getCharSequence(Notification.EXTRA_TEXT)+"|"+(Build.VERSION.SDK_INT>=26?n.getChannelId():"")));nm.cancel(id);}}
  /** الإشعار الثابت لازم يطابق الحالة الحقيقية دلوقتي */
  void statusOk(){JSONObject d=PrayerCore.load(app);PrayerCore.State st=PrayerCore.state(d,now());Notification n=shadowOf(nm).getNotification(PrayerCore.NOTIF_ID);
    boolean on=d!=null&&d.optBoolean("on",false)&&st.target>0;
    if(!on){if(n!=null)bad.add("إشعار ثابت ظاهر وهو مقفول عند "+fmt(now()));return;}
    if(n==null){bad.add("الإشعار الثابت مش ظاهر عند "+fmt(now()));return;}
    String t=String.valueOf(n.extras.getCharSequence(Notification.EXTRA_TITLE));if(!t.equals(st.title))bad.add("الإشعار الثابت قديم عند "+fmt(now())+": «"+t+"» والصح «"+st.title+"»");}
  // ---------- المتوقّع: يوم بيوم من نفس الحساب (متطابق مع الصفحة في parity)، من غير أي جدولة ----------
  List<Rec> expected(String raw,long from,long to)throws Exception{TreeMap<Long,JSONObject> ev=new TreeMap<>();TreeMap<String,Rec> out=new TreeMap<>();
    for(long t=from-DAY;t<to+DAY;t+=DAY/2){JSONObject o=J(raw);PrayerCalc.extend(o,t);JSONArray a=o.getJSONArray("ev");for(int i=0;i<a.length();i++){JSONObject e=a.getJSONObject(i);ev.put(e.getLong("t"),e);}
      JSONArray az=o.getJSONObject("azk").getJSONArray("ts");if(o.getJSONObject("azk").optBoolean("on"))for(int i=0;i<az.length();i++){JSONObject e=az.getJSONObject(i);long x=PrayerCore.afterPrayer(o,e.getLong("t"));put(out,new Rec("AZK",x,x,e.getString("k")),from,to);}
      for(PrayerNotes.Ev e:PrayerNotes.delivery(o,t-DAY,t+DAY,TimeZone.getDefault()))put(out,new Rec("NOTE",e.at,e.at,e.kind+"|"+e.title+"|"+e.body+"|"+(Build.VERSION.SDK_INT>=26?e.ch:"")),from,to);}
    JSONObject o=J(raw);boolean adhan=o.optBoolean("adhan",true),iq=o.optBoolean("iqn")&&o.optBoolean("iqs",true);int spk=o.optInt("sp",0);
    for(JSONObject e:ev.values()){long t=e.getLong("t");if(adhan&&e.optInt("v",1)!=0)put(out,new Rec("ADHAN",t,t,e.optString("n")+"|"+PrayerCore.voiceOf(o,e,"fajr".equals(e.optString("k")))),from,to);
      if(iq&&e.optInt("iq")>0){long x=t+e.optInt("iq")*MIN;put(out,new Rec("IQAMA",x,x,e.optString("n")),from,to);}
      if(spk>0&&e.optInt("v",1)!=0)put(out,new Rec("SPEAK",t,t-spk*MIN,""),from-spk*0,to);}
    List<Rec> L=new ArrayList<>(out.values());L.sort((a,b)->Long.compare(a.at,b.at));return L;}
  private static void put(Map<String,Rec> m,Rec r,long from,long to){if(r.at<=from||r.at>=to)return;m.put(r.kind+r.due+r.info,r);}
  /** كل متوقّع حصل مرة واحدة بالظبط، ومفيش زيادة. skip = فترات التطبيق مفتوح فيها (الصفحة هي اللي بتتصرف) */
  String compare(List<Rec> exp,long tol,List<long[]> skip,Set<String> skipKinds){int miss=0,dup=0,late=0,extra=0;StringBuilder b=new StringBuilder();Map<String,Integer> cnt=new TreeMap<>();
    Map<String,List<Rec>> got=new HashMap<>();for(Rec r:log)if(!r.kind.equals("DHIKR"))got.computeIfAbsent(r.kind+r.due+r.info,k->new ArrayList<>()).add(r);
    for(Rec e:exp){List<Rec> g=got.remove(e.kind+e.due+e.info);boolean sk=false;if(skipKinds.contains(e.kind))for(long[] w:skip)if(e.at>=w[0]&&e.at<=w[1])sk=true;
      if(sk){if(g!=null&&e.kind.equals("NOTE")){boolean in=false;for(Rec r:g)for(long[] w:skip)if(r.at>w[0]&&r.at<w[1])in=true;if(in){extra++;if(extra<8)b.append("\n  نزل والتطبيق مفتوح: "+g.get(0));}}continue;}
      if(g==null){miss++;if(miss<8)b.append("\n  ناقص: "+e);continue;}
      cnt.merge(e.kind,1,Integer::sum);if(g.size()>1){dup++;if(dup<8)b.append("\n  مكرر ×"+g.size()+": "+g);}
      long dl=g.get(0).at-e.at;if(dl<-5000||dl>tol){late++;if(late<8)b.append("\n  في وقت غلط: "+g.get(0)+" المفروض "+fmt(e.at));}}
    for(List<Rec> g:got.values()){extra+=g.size();if(extra<12)b.append("\n  زيادة: "+g);}
    String r="ناقص "+miss+" مكرر "+dup+" وقت غلط "+late+" زيادة "+extra+" · حصل "+cnt+" · صحيان "+wakes+" · مشاكل "+bad.size();for(int i=0;i<Math.min(6,bad.size());i++)b.append("\n  "+bad.get(i));
    boolean ok=miss+dup+late+extra+bad.size()==0;System.out.println((ok?"✓ ":"✗ ")+getClass().getSimpleName()+" API "+Build.VERSION.SDK_INT+" · "+name+": "+r+b);return ok?"":r+b;}
  String name="";
  void sleep(String f,int days)throws Exception{String raw=read("new_"+f+".json");long t0=day0(J(raw),9,0);boot(t0);name=f+" "+days+" يوم";sync(raw);runUntil(t0+days*DAY-10*MIN-1,true);
    String r=compare(expected(raw,t0+1000,t0+days*DAY-10*MIN),1000,new ArrayList<>(),new HashSet<>());int dh=0;for(Rec x:log)if(x.kind.equals("DHIKR"))dh++;if(dh>0)System.out.println("✓   ذكر متكرر اتشغّل "+dh);assertEquals("",r);}

  @org.robolectric.annotation.Implements(Service.class) public static class FgShadow extends ShadowService{static int n=0;
    @org.robolectric.annotation.Implementation protected void startForeground(int id,Notification x)throws Exception{n++;super.startForeground(id,x);}}
}
