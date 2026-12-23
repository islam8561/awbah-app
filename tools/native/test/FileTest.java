package com.awbah.app;
import android.app.*;import android.content.*;import android.net.Uri;import androidx.activity.result.ActivityResult;import com.getcapacitor.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import org.robolectric.shadows.util.DataSource;import java.io.*;import java.lang.reflect.*;import java.util.*;import java.util.concurrent.TimeUnit;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (٢٣ ديسمبر، قراية الكود كله) ملفات المستخدم: صوت أذان تالف أو مش على الجهاز، وكتاب اتبدّل بنفس الاسم والمكان، وآخر ثانية قبل الأذان، وصوتين فوق بعض، وأرقام ودجت التسبيح */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,ActTest.SwShadow.class})
public class FileTest extends Sim{
  int n=0;void ok(boolean c,String t){n++;if(!c)bad.add(t);}
  static final Set<DataSource> BAD=new HashSet<>();static boolean badAll=false;static String errAt=null;
  File voice(String id,int len)throws Exception{File d=new File(app.getFilesDir(),"adhan");d.mkdirs();File f=new File(d,id+".mp3");try(FileOutputStream o=new FileOutputStream(f)){o.write(new byte[len]);}return f;}
  void send(Intent i){if(android.os.Build.VERSION.SDK_INT>=26)app.startForegroundService(i);else app.startService(i);pump();}
  void go(long ms){ShadowLooper.idleMainLooper(ms,TimeUnit.MILLISECONDS);pump();}
  void quit(){for(Live L:new ArrayList<>(live.values()))L.c.destroy();live.clear();nm.cancelAll();}
  Intent adhan(String file,boolean fajr,long cut){go(1000);return new Intent(app,AdhanService.class).putExtra("file",file).putExtra("name",fajr?"الفجر":"الظهر").putExtra("at",now()).putExtra("fajr",fajr).putExtra("cut",cut);}
  JSONObject lg()throws Exception{return J(PrayerCore.adhanLog(app));}
  AdhanService svc(){Live L=live.get(AdhanService.class.getName());return L==null?null:(AdhanService)L.s;}
  int files(String dir){String[] a=new File(app.getFilesDir(),dir).list();return a==null?0:a.length;}
  String wait(int from)throws Exception{for(int i=0;i<250&&PlugTest.resp.size()<=from;i++){Thread.sleep(20);ShadowLooper.idleMainLooper();}ShadowLooper.idleMainLooper(5,TimeUnit.MILLISECONDS);return PlugTest.resp.size()>from?PlugTest.resp.get(from).replace("\\/","/"):"";}
  byte[] fill(int len,int v){byte[] b=new byte[len];Arrays.fill(b,(byte)v);return b;}
  void all()throws Exception{String raw=read("new_full.json");boot(day0(J(raw),11,0));PrayerCore.save(app,raw);BAD.clear();badAll=false;errAt=null;PlugTest.resp.clear();
    ShadowMediaPlayer.setMediaInfoProvider(ds->{if(badAll||BAD.contains(ds))return null;ShadowMediaPlayer.MediaInfo m=new ShadowMediaPlayer.MediaInfo(60000,0);if(errAt!=null&&DataSource.toDataSource(errAt).equals(ds))m.scheduleErrorAtOffset(700,1,-1007);return m;});
    // ١) صوت المستخدم موجود ومش بيشتغل: الأذان بالافتراضي مش سكوت، وللفجر صوت الفجر، والسجل بيقول السبب
    File f=voice("c1",5000);BAD.add(DataSource.toDataSource(f.getAbsolutePath()));send(adhan("custom/c1",false,9000));go(500);
    ok(AdhanService.playing,"ملف الأذان تالف: الأذان اشتغل بالافتراضي");ok(lg().optBoolean("fb"),"والسجل فيه إنه الافتراضي");ok(AdhanService.playing&&svc().cut==27750,"والمختصر بقصّة الصوت الافتراضي");quit();
    send(adhan("custom/c1",true,9000));go(500);ok(AdhanService.playing&&svc().cut==29000,"والفجر بصوت الفجر (قصّته ٢٩ ثانية)");quit();
    send(adhan("custom/zz",false,0));go(500);ok(AdhanService.playing&&lg().optBoolean("fb"),"ملف مش على الجهاز: الافتراضي، والسجل بيقول");quit();
    send(adhan("custom/../x",false,0));go(500);ok(AdhanService.playing,"اسم غلط: الافتراضي");quit();
    // ملف بيقع بعد أول ثانية: الافتراضي من الأول. وبعد دقيقة: وقف فعلًا
    File g=voice("c2",5000);errAt=g.getAbsolutePath();send(adhan("custom/c2",false,0));go(1500);ok(AdhanService.playing&&lg().optBoolean("fb"),"ملف وقع في أول ثانية: الافتراضي من الأول");quit();errAt=null;
    send(adhan("custom/c2",false,0));go(500);ok(AdhanService.playing&&!lg().optBoolean("fb")&&svc().cut==0,"والملف السليم بيشتغل هو نفسه");go(20000);if(AdhanService.mp!=null)shadowOf(AdhanService.mp).invokeErrorListener(1,-1007);go(100);ok(!AdhanService.playing&&"error".equals(lg().optString("why")),"وقع بعد ٢٠ ثانية: مكتوب خطأ ومش بيبدأ من الأول");quit();
    // ٢) آخر ثانية قبل الأذان: تحديث الجدول ما يشيلش منبّه الأذان اللي جاي حالًا
    JSONObject d=J(raw);long T=0;JSONArray ev=d.getJSONArray("ev");for(int i=0;i<ev.length()&&T==0;i++)if(ev.getJSONObject(i).getLong("t")>now()+60000&&ev.getJSONObject(i).optInt("v",1)!=0)T=ev.getJSONObject(i).getLong("t");
    for(long left:new long[]{5000,900,1}){PrayerCore.scheduleAdhanAlarm(app,d,T-left);boolean on=false;for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())if(shadowOf(a.operation).getRequestCode()==7405&&a.getTriggerAtMs()==T)on=true;ok(on,"باقي "+left+" ملّي على الأذان: منبّهه لسه محطوط");}
    PrayerCore.scheduleAdhanAlarm(app,d,T);for(ShadowAlarmManager.ScheduledAlarm a:sa.getScheduledAlarms())if(shadowOf(a.operation).getRequestCode()==7405)ok(a.getTriggerAtMs()>T,"ووقت الأذان: المنبّه للي بعده");
    // ٣) نفس الخدمة اتشغّلت مرتين: صوت واحد
    Intent[] two={new Intent(app,AzkarService.class).putExtra("k","s").putExtra("test",true),new Intent(app,DhikrService.class).putExtra("t","سبحان الله").putExtra("file","azkar/sabah-hasbiya"),new Intent(app,IqamaService.class).putExtra("name","الظهر")};
    String rp=read("new_rp.json");PrayerCore.save(app,rp);for(Intent i:two){Class<?> c=Class.forName(i.getComponent().getClassName());go(1000);send(i);Field m=c.getDeclaredField("mp");m.setAccessible(true);android.media.MediaPlayer a=live.containsKey(c.getName())?(android.media.MediaPlayer)m.get(live.get(c.getName()).s):null;ok(a!=null,c.getSimpleName()+": اشتغل");go(300);send(i);android.media.MediaPlayer b=live.containsKey(c.getName())?(android.media.MediaPlayer)m.get(live.get(c.getName()).s):null;
      if(a!=null)ok(b!=null&&(a==b||shadowOf(a).getState()==ShadowMediaPlayer.State.END),c.getSimpleName()+": اتشغّلت تاني: الصوت الأول وقف ("+(b==null?"مفيش":shadowOf(a).getState())+")");quit();}
    // ٤) أرقام ودجت التسبيح زي إعداد المستخدم
    for(boolean ar:new boolean[]{true,false}){JSONObject w=J(raw);w.getJSONObject("rx").put("nar",ar);android.view.View v=WidgetUi.tasbih(app,w,1,now()).apply(app,new android.widget.FrameLayout(app));String s="";for(int id:new int[]{R.id.t_total,R.id.t_count,R.id.t_goal})s+=((android.widget.TextView)v.findViewById(id)).getText()+" ";ok(s.matches(ar?"[^0-9]*[٠-٩][^0-9]*":"[^٠-٩]*[0-9][^٠-٩]*"),"أرقام ودجت التسبيح "+(ar?"عربي":"إنجليزي")+": "+s);}
    // ٥) الإضافة: اختيار صوت، واستيراد كتاب
    if(android.os.Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);}
    ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();AwbahNativePlugin P=AwbahNativePlugin.INST;PlugTest.MH mh=new PlugTest.MH(P.getBridge());
    Method pick=AwbahNativePlugin.class.getDeclaredMethod("pickAdhanResult",PluginCall.class,ActivityResult.class);pick.setAccessible(true);ShadowContentResolver cr=shadowOf(app.getContentResolver());Uri au=Uri.parse("content://m/adhan.mp3");
    for(File x:new File(app.getFilesDir(),"adhan").listFiles())x.delete();ActivityResult res=new ActivityResult(Activity.RESULT_OK,new Intent().setData(au));
    cr.registerInputStreamSupplier(au,()->new ByteArrayInputStream(fill(200000,7)));int r0=PlugTest.resp.size();pick.invoke(P,new PluginCall(mh,"A","1","pickAdhan",new JSObject()),res);String r=wait(r0);ok(r.contains("custom/c")&&files("adhan")==1,"صوت سليم: اتنسخ مرة ("+r+")");
    badAll=true;r0=PlugTest.resp.size();pick.invoke(P,new PluginCall(mh,"A","2","pickAdhan",new JSObject()),res);r=wait(r0);ok(r.contains("✗")&&r.contains("BADAUDIO")&&files("adhan")==1,"ملف مش بيشتغل: مرفوض ومفيش نسخة فاضلة ("+r+" · "+files("adhan")+")");badAll=false;
    cr.registerInputStreamSupplier(au,()->new InputStream(){int k=0;public int read()throws IOException{if(++k>90000)throw new IOException("انقطع");return 1;}});r0=PlugTest.resp.size();pick.invoke(P,new PluginCall(mh,"A","3","pickAdhan",new JSObject()),res);r=wait(r0);ok(r.contains("✗")&&files("adhan")==1,"القراية اتقطعت: مرفوض ومفيش نص ملف ("+files("adhan")+")");
    Uri bu=Uri.parse("content://m/1.pdf");String a1=book(P,mh,cr,bu,fill(300000,1)),a2=book(P,mh,cr,bu,fill(300000,1)),b1=book(P,mh,cr,bu,fill(400000,2)),b2=book(P,mh,cr,bu,fill(400000,3)),a3=book(P,mh,cr,bu,fill(300000,1)),b3=book(P,mh,cr,bu,fill(400000,2));
    ok(a1.length()>0&&a1.equals(a2)&&a1.equals(a3),"نفس الكتاب تاني: نفس النسخة");ok(!b1.equals(a1)&&len(b1)==400000,"كتاب تاني بنفس الاسم والمكان: نسخته هو مش القديمة ("+len(b1)+")");ok(!b2.equals(b1)&&!b2.equals(a1)&&b3.equals(b1),"ونفس الحجم ومحتوى مختلف: برضه لوحده");ok(files("books")==3&&len(a1)==300000,"والقديم زي ما هو، من غير ملفات مؤقتة ("+files("books")+")");
    cr.registerInputStreamSupplier(Uri.parse("content://m/2.pdf"),()->new InputStream(){int k=0;public int read()throws IOException{if(++k>9000)throw new IOException("انقطع");return 1;}});r0=PlugTest.resp.size();P.pdfImport(new PluginCall(mh,"A","9","pdfImport",new JSObject("{\"uri\":\"content://m/2.pdf\"}")));ok(PlugTest.resp.get(r0).contains("✗")&&files("books")==3,"النسخ اتقطع: مرفوض ومفيش ملف مؤقت");
    c.pause().stop().destroy();System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"ملفات المستخدم API "+android.os.Build.VERSION.SDK_INT+": "+(n-bad.size())+"/"+n);for(String s:bad)System.out.println("✗   "+s);assertTrue(bad.toString(),bad.isEmpty());}
  String book(AwbahNativePlugin P,PlugTest.MH mh,ShadowContentResolver cr,Uri u,byte[] b)throws Exception{cr.registerInputStreamSupplier(u,()->new ByteArrayInputStream(b));int k=PlugTest.resp.size();P.pdfImport(new PluginCall(mh,"A","b"+k,"pdfImport",new JSObject("{\"uri\":\""+u+"\"}")));java.util.regex.Matcher m=java.util.regex.Pattern.compile("file:[^\"]+").matcher(PlugTest.resp.get(k).replace("\\/","/"));return m.find()?m.group():"";}
  long len(String u){return u.isEmpty()?-1:new File(Uri.parse(u).getPath()).length();}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
}
