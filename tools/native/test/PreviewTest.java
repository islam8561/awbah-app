package com.awbah.app;
import android.app.*;import android.content.*;import android.media.AudioManager;import android.os.*;import com.getcapacitor.*;import org.json.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (٢٧ ديسمبر ٢٠٢٦) «جرّبه الآن»: الإشعار الحقيقي والتطبيق مفتوح، من غير ما الجدول يتلمس. وتنبيه الشروق في ميعاده */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,ActTest.SwShadow.class})
public class PreviewTest extends Sim{
  String[] alarms(){List<String> l=new ArrayList<>();for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())l.add(a.getTriggerAtMs()+"|"+shadowOf(a.operation).getRequestCode()+"|"+shadowOf(a.operation).getSavedIntent().filterHashCode());Collections.sort(l);return l.toArray(new String[0]);}
  void all()throws Exception{String raw=read("new_full.json");long t0=day0(J(raw),10,30);boot(t0);
    android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";if(Build.VERSION.SDK_INT>=26)ShadowWebView.setCurrentWebViewPackage(pi);
    ((AudioManager)app.getSystemService(Context.AUDIO_SERVICE)).setRingerMode(AudioManager.RINGER_MODE_NORMAL);
    ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();sync(raw);PrayerCore.setForeground(true);
    AwbahNativePlugin P=AwbahNativePlugin.INST;PlugTest.resp.clear();PlugTest.MH mh=new PlugTest.MH(P.getBridge());nm.cancelAll();pump();log.clear();
    // قناة ما اتعملتش: أندرويد بيرمي الإشعار، فالرد مش «تم»
    if(Build.VERSION.SDK_INT>=26){P.previewNote(new PluginCall(mh,"A","w","previewNote",new JSObject("{\"title\":\"x\",\"ch\":\"awbah-gone\"}")));assertTrue(PlugTest.resp.get(0),PlugTest.resp.get(0).contains("\"why\":\"err\""));assertNull(shadowOf(nm).getNotification(PrayerNotes.PREVIEW));}
    String[] before=alarms();String prefs=sp().getAll().toString();
    for(String[] x:new String[][]{{"","{\"title\":\"صلاة الضحى\",\"body\":\"تجربة\",\"ch\":\"awbah-r-duha\"}"},{"s","{\"k\":\"s\",\"snd\":\"sayyid\"}"},{"m","{\"k\":\"m\",\"snd\":\"rot\"}"},{"iq","{\"k\":\"iq\",\"name\":\"الظهر\"}"},{"rp","{\"k\":\"rp\",\"a\":\"98\",\"body\":\"ذكر\"}"}}){
      int n=PlugTest.resp.size();P.previewNote(new PluginCall(mh,"A","c"+x[0],"previewNote",new JSObject(x[1])));String r=PlugTest.resp.get(n);assertTrue(x[0]+" "+r,r.contains("\"ok\":true"));
      if(x[0].isEmpty()){Notification z=shadowOf(nm).getNotification(PrayerNotes.PREVIEW);assertNotNull(z);assertEquals("صلاة الضحى",z.extras.getString(Notification.EXTRA_TITLE));if(Build.VERSION.SDK_INT>=26)assertEquals("awbah-r-duha",z.getChannelId());continue;}
      pump();String cn="com.awbah.app."+(x[0].equals("iq")?"IqamaService":x[0].equals("rp")?"DhikrService":"AzkarService");Live L=live.get(cn);assertNotNull(cn+" اشتغلت",L);
      Object mp=L.s instanceof IqamaService?((IqamaService)L.s).mp:L.s instanceof DhikrService?((DhikrService)L.s).mp:((AzkarService)L.s).mp;assertNotNull(x[0]+": الصوت شغال والتطبيق مفتوح",mp);
      L.s.stopSelf();L.c.destroy();live.remove(cn);pump();}
    assertArrayEquals("المواعيد المتجدولة زي ما هي",before,alarms());
    // مسار من الصفحة مرفوض، والإشعارات المقفولة بتترد بسببها
    int n=PlugTest.resp.size();P.previewNote(new PluginCall(mh,"A","x","previewNote",new JSObject("{\"k\":\"rp\",\"a\":\"../x\"}")));assertTrue(PlugTest.resp.get(n).contains("\"why\":\"err\""));
    if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=new NotificationChannel("off","x",NotificationManager.IMPORTANCE_NONE);nm.createNotificationChannel(ch);n++;P.previewNote(new PluginCall(mh,"A","y","previewNote",new JSObject("{\"title\":\"x\",\"ch\":\"off\"}")));assertTrue(PlugTest.resp.get(n).contains("channel"));}
    shadowOf(nm).setNotificationsEnabled(false);n=PlugTest.resp.size();P.previewNote(new PluginCall(mh,"A","z","previewNote",new JSObject("{\"k\":\"s\"}")));assertTrue(PlugTest.resp.get(n).contains("perm"));
    c.pause().stop().destroy();System.out.println("✓ المعاينة الحية API "+Build.VERSION.SDK_INT);}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=31) public void a31()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
  /** الشروق مرة كل يوم في ميعاده بالظبط، ومقفول = ولا مرة */
  @Test @Config(sdk=34) public void sunrise()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,12,0);boot(t0);sync(raw);runUntil(t0+5*DAY,true);
    Set<Long> want=new TreeSet<>(),got=new TreeSet<>();JSONArray a=d.getJSONArray("days");for(int i=0;i<a.length();i++){long t=a.getJSONObject(i).getJSONArray("p").getJSONArray(1).getLong(2);if(t>t0&&t<t0+5*DAY)want.add(t);}
    int k=0;for(Rec r:log)if(r.kind.equals("NOTE")&&r.info.contains("أشرقت الشمس")){k++;got.add(r.due);assertTrue(r.at-r.due<1000);}assertEquals(5,want.size());assertEquals(want,got);assertEquals(5,k);
    JSONArray nr=d.getJSONObject("rx").getJSONArray("nr");for(int i=nr.length()-1;i>=0;i--)if("sun".equals(nr.getJSONObject(i).getString("k")))nr.remove(i);sync(d.toString());log.clear();runUntil(now()+2*DAY,true);for(Rec r:log)assertFalse(r.info.contains("أشرقت"));
    System.out.println("✓ الشروق ٥ أيام في ميعاده");}
}
