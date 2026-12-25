package com.awbah.app;
import android.app.*;import android.appwidget.*;import android.content.*;import android.content.pm.PackageManager;import com.getcapacitor.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import java.util.concurrent.TimeUnit;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (بعد ١٨٣، بلاغ إسلام بفيديو بوكو) إضافة الودجت من جوّه التطبيق: كل رد ممكن من الهاتف بيوصل للصفحة زي ما هو ومرة واحدة، والودجت الموجود ما بيتلمسش أبدًا */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,ActTest.SwShadow.class,PinTest.WmShadow.class})
public class PinTest extends Sim{
  /** الهاتف: sup بيدعم الإضافة، ok ردّه، boom بيرمي خطأ */
  @Implements(AppWidgetManager.class) public static class WmShadow extends ShadowAppWidgetManager{static boolean sup,ok,boom;static String asked;
    @Implementation(minSdk=26) @Override protected boolean isRequestPinAppWidgetSupported(){return sup;}
    @Implementation(minSdk=26) @Override protected boolean requestPinAppWidget(ComponentName n,android.os.Bundle e,PendingIntent p){asked=n.getShortClassName();if(boom)throw new SecurityException("x");return ok;}
    /** زي أندرويد: null = المستخدم الحالي (AppWidgetManager.getInstalledProvidersForProfile). محاكي Robolectric بيرجّع قايمة فاضية معاها */
    @Implementation(minSdk=26) @Override protected List<AppWidgetProviderInfo> getInstalledProvidersForPackage(String k,android.os.UserHandle u){assertNull(u);List<AppWidgetProviderInfo> l=new ArrayList<>();for(AppWidgetProviderInfo i:getInstalledProviders())if(i.provider.getPackageName().equals(k))l.add(i);return l;}}
  static final Class<?>[] W={PrayerWidget.class,PrayerWidgetSmall.class};
  ActivityController<MainActivity> c;AwbahNativePlugin P;MessageHandler mh;ShadowAppWidgetManager sw;int cb=0;final List<AppWidgetProviderInfo> known=new ArrayList<>();
  void open(String maker,int reg)throws Exception{if(c!=null)c.pause().stop().destroy();JSONObject d=J(read("new_full.json"));if(cb==0)boot(day0(d,9,0));ShadowBuild.setManufacturer(maker);WmShadow.sup=WmShadow.ok=true;WmShadow.boom=false;WmShadow.asked="";
    if(android.os.Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);}
    sw=shadowOf(AppWidgetManager.getInstance(app));for(AppWidgetProviderInfo x:known)sw.removeInstalledProvider(x);known.clear();
    for(int i=-1;i<reg;i++){AppWidgetProviderInfo x=new AppWidgetProviderInfo();x.provider=i<0?new ComponentName("org.example","org.example.W"):new ComponentName(app,W[i]);sw.addInstalledProvider(x);known.add(x);}
    c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();c.windowFocusChanged(true);P=AwbahNativePlugin.INST;mh=new PlugTest.MH(P.getBridge());PlugTest.resp.clear();}
  PluginCall pc(String m,String a)throws Exception{return new PluginCall(mh,"AwbahNative","p"+(++cb),m,new JSObject(a));}
  void go(int ms){ShadowLooper.idleMainLooper(ms,TimeUnit.MILLISECONDS);}
  /** الرد الوحيد من آخر مرة */
  JSONObject one(String why)throws Exception{assertEquals(why+": رد واحد",1,PlugTest.resp.size());String s=PlugTest.resp.remove(0);assertTrue(s,s.contains("✓"));return J(s.substring(s.indexOf('{')));}
  void is(String why,JSONObject r,boolean ok,boolean win,int count)throws Exception{assertEquals(why+" "+r,ok,r.getBoolean("ok"));assertEquals(why+" "+r,win,r.getBoolean("win"));assertEquals(why+" "+r,count,r.getInt("count"));}
  int st(int i){int s=app.getPackageManager().getComponentEnabledSetting(new ComponentName(app,W[i]));assertTrue("الودجت اتعطّل",s==PackageManager.COMPONENT_ENABLED_STATE_DEFAULT||s==PackageManager.COMPONENT_ENABLED_STATE_ENABLED);return s;}
  /** الهاتف اتطلب منه يقرا الودجت تاني؟ (الحالة اتبدّلت بين الافتراضي ومفعّل في الاتنين) */
  void read(String why,int[] was,boolean want){for(int i=0;i<2;i++)assertEquals(why,want,was[i]!=st(i));}
  int[] now2(){return new int[]{st(0),st(1)};}
  void all()throws Exception{boolean O=android.os.Build.VERSION.SDK_INT>=26;
    open("Xiaomi",2);P.widgetInfo(pc("widgetInfo","{}"));JSONObject r=one("widgetInfo");assertEquals(r.toString(),"xiaomi",r.getString("mk"));assertEquals(2,r.getInt("reg"));assertEquals(0,r.getInt("count"));assertEquals(O,r.getBoolean("pin"));int[] s=now2();
    if(O){
      // بوكو: قال تمام وما فتحش حاجة
      P.widgetPin(pc("widgetPin","{\"k\":\"full\"}"));go(1000);assertEquals("لسه بيستنى",0,PlugTest.resp.size());go(2000);is("بوكو",one("بوكو"),true,false,0);assertEquals(".PrayerWidget",WmShadow.asked);read("مفيش ودجت: اقراه تاني",s,true);go(5000);assertEquals(0,PlugTest.resp.size());
      s=now2();P.widgetPin(pc("widgetPin","{\"k\":\"small\"}"));go(3000);one("تاني");assertEquals(".PrayerWidgetSmall",WmShadow.asked);read("وتاني مرة برضه بتتبعت",s,true);s=now2();
      // النافذة فتحت (نافذة فوق أوبة، أو أخدت التركيز بس)، وبعد ما كانت مفتوحة قبل كده
      P.widgetPin(pc("widgetPin","{}"));go(300);c.pause();go(300);is("نافذة",one("نافذة"),true,true,0);c.resume();
      P.widgetPin(pc("widgetPin","{}"));go(300);c.windowFocusChanged(false);go(300);is("تركيز",one("تركيز"),true,true,0);c.windowFocusChanged(true);
      P.widgetPin(pc("widgetPin","{}"));go(3000);is("التغطية القديمة ما بتتحسبش",one("بعدها"),true,false,0);s=now2();
      // رفض، وخطأ
      WmShadow.ok=false;P.widgetPin(pc("widgetPin","{}"));is("رفض",one("رفض"),false,false,0);read("رفض",s,true);WmShadow.boom=true;P.widgetPin(pc("widgetPin","{}"));is("خطأ",one("خطأ"),false,false,0);WmShadow.boom=false;WmShadow.ok=true;s=now2();
      // ضافه على طول من غير نافذة، وبعدها فيه ودجت موجود: ما نلمسوش
      P.widgetPin(pc("widgetPin","{}"));go(300);sw.createWidget(PrayerWidget.class,R.layout.widget_prayer);go(300);is("على طول",one("على طول"),true,false,1);
      P.widgetPin(pc("widgetPin","{}"));go(3000);is("فيه واحد قبل كده",one("تاني"),true,false,1);WmShadow.ok=false;P.widgetPin(pc("widgetPin","{}"));is("رفض وفيه واحد",one("رفض"),false,false,1);read("فيه ودجت على الشاشة: ممنوع اللمس",s,false);
      PrayerCore.save(app,read("new_full.json"));
      P.widgetInfo(pc("widgetInfo","{\"refresh\":true}"));
      JSONObject report=one("refresh");
      assertEquals(1,report.getInt("full"));
      assertEquals(0,report.getInt("small"));
      assertEquals("sent",report.getString("delivery"));
      // الشاشة اتقفلت في النص: رد واحد ومفيش وقعة
      WmShadow.ok=true;P.widgetPin(pc("widgetPin","{}"));go(100);c.pause().stop().destroy();c=null;go(3000);assertTrue(PlugTest.resp.size()<=1);
    }else{P.widgetPin(pc("widgetPin","{}"));is("قبل أندرويد ٨",one("قبل ٨"),false,false,0);}
    // الهاتف مش عارف الودجت خالص: يتقال له يقراه، مرة واحدة كل فتحة
    open("samsung",0);s=now2();for(int i=0;i<3;i++){P.widgetInfo(pc("widgetInfo","{}"));r=one("reg");assertEquals(0,r.getInt("reg"));assertEquals("samsung",r.getString("mk"));}read("مش متسجّل",s,true);
    // صفحة الأذونات: شاومي ليها صفحتها، ولو مش موجودة أو هاتف تاني يبقى صفحة التطبيق
    ShadowApplication sh=shadowOf(app);sh.checkActivities(true);ShadowPackageManager pm=shadowOf(app.getPackageManager());ComponentName det=new ComponentName("com.android.settings","com.android.settings.D"),own=new ComponentName("com.miui.securitycenter","com.miui.permcenter.P");
    pm.addActivityIfNotPresent(det);IntentFilter f=new IntentFilter(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS);f.addCategory(Intent.CATEGORY_DEFAULT);f.addDataScheme("package");pm.addIntentFilterForActivity(det,f);
    for(String[] x:new String[][]{{"samsung","0"},{"Xiaomi","0"},{"Xiaomi","1"}}){ShadowBuild.setManufacturer(x[0]);if(x[1].equals("1")){pm.addActivityIfNotPresent(own);IntentFilter g=new IntentFilter("miui.intent.action.APP_PERM_EDITOR");g.addCategory(Intent.CATEGORY_DEFAULT);pm.addIntentFilterForActivity(own,g);}
      while(sh.getNextStartedActivity()!=null);P.appSettings(pc("appSettings","{}"));assertTrue(one("appSettings").getBoolean("ok"));Intent i=sh.getNextStartedActivity();assertNotNull(x[0],i);assertTrue((i.getFlags()&Intent.FLAG_ACTIVITY_NEW_TASK)!=0);
      if(x[1].equals("1")){assertEquals("miui.intent.action.APP_PERM_EDITOR",i.getAction());assertEquals("com.miui.securitycenter",i.getPackage());assertEquals(app.getPackageName(),i.getStringExtra("extra_pkgname"));}
      else{assertEquals(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,i.getAction());assertEquals("package:"+app.getPackageName(),i.getDataString());}assertNull(sh.getNextStartedActivity());}
    c.pause().stop().destroy();c=null;System.out.println("✓ إضافة الودجت API "+android.os.Build.VERSION.SDK_INT);}
  /** (٢٣ ديسمبر) كل زرار بيفتح إعدادات الهاتف: يفتح الصفحة الصح ويقول «فتحت»، ولو الهاتف ما عندوش الصفحة يقول «ما فتحتش» مرة واحدة ومن غير وقعة.
      والبطارية: بعد ما أوبة يبقى مسموح لها، نافذة أندرويد بتقفل نفسها فورًا، فبنفتح صفحة التطبيق */
  void set(String why,String m,String act,boolean pkg)throws Exception{ShadowApplication sh=shadowOf(app);while(sh.getNextStartedActivity()!=null);AwbahNativePlugin.class.getMethod(m,PluginCall.class).invoke(P,pc(m,"{}"));JSONObject r=one(why);assertEquals(why+" "+r,act!=null,r.getBoolean("opened"));
    Intent i=sh.getNextStartedActivity();if(act==null){assertNull(why,i);return;}assertNotNull(why,i);assertEquals(why,act,i.getAction());assertTrue(why,(i.getFlags()&Intent.FLAG_ACTIVITY_NEW_TASK)!=0);if(pkg)assertEquals(why,"package:"+app.getPackageName(),i.getDataString());assertNull(why+": صفحة واحدة بس",sh.getNextStartedActivity());}
  void sets()throws Exception{int v=android.os.Build.VERSION.SDK_INT;open("samsung",2);String A="android.settings.",D=android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS;ShadowPowerManager pw=shadowOf((android.os.PowerManager)app.getSystemService(Context.POWER_SERVICE));
    pw.setIgnoringBatteryOptimizations(app.getPackageName(),false);set("بطارية","batterySettings",A+"REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",true);pw.setIgnoringBatteryOptimizations(app.getPackageName(),true);set("بطارية ومسموح","batterySettings",D,true);
    set("منبه دقيق","exactSettings",v>=31?A+"REQUEST_SCHEDULE_EXACT_ALARM":D,true);set("الوقت","dateSettings",android.provider.Settings.ACTION_DATE_SETTINGS,false);set("شاشة كاملة","fsiSettings",v>=34?A+"MANAGE_APP_USE_FULL_SCREEN_INTENT":D,true);set("إشعارات","notifSettings",v>=26?A+"APP_NOTIFICATION_SETTINGS":D,v<26);
    ShadowApplication sh=shadowOf(app);sh.checkActivities(true);for(boolean ig:new boolean[]{false,true}){pw.setIgnoringBatteryOptimizations(app.getPackageName(),ig);for(String m:new String[]{"batterySettings","exactSettings","dateSettings","fsiSettings","notifSettings"})set("الهاتف ما عندوش: "+m,m,null,false);}
    /* عنده صفحة التطبيق بس: البديل بيفتح */
    ShadowPackageManager pm=shadowOf(app.getPackageManager());ComponentName det=new ComponentName("com.android.settings","com.android.settings.D");pm.addActivityIfNotPresent(det);IntentFilter f=new IntentFilter(D);f.addCategory(Intent.CATEGORY_DEFAULT);f.addDataScheme("package");pm.addIntentFilterForActivity(det,f);
    pw.setIgnoringBatteryOptimizations(app.getPackageName(),false);for(String m:new String[]{"batterySettings","exactSettings","fsiSettings","notifSettings"})set("بديل: "+m,m,D,true);set("الوقت من غير بديل","dateSettings",null,false);
    c.pause().stop().destroy();c=null;System.out.println("✓ إعدادات الهاتف API "+v);}
  /** قايمة الودجت في الهاتف بتعرض صورة الودجت، مش أيقونة التطبيق ولا رسمة فاضية */
  @Test @GraphicsMode(GraphicsMode.Mode.NATIVE) @Config(sdk=31) public void preview()throws Exception{boot(System.currentTimeMillis());int[] x={R.xml.awbah_prayer_widget,R.xml.awbah_small_widget};double[] want={360/190.0,1};
    for(int i=0;i<2;i++)try(android.content.res.XmlResourceParser p=app.getResources().getXml(x[i])){while(p.next()!=org.xmlpull.v1.XmlPullParser.START_TAG);String A="http://schemas.android.com/apk/res/android";int img=p.getAttributeResourceValue(A,"previewImage",0);assertTrue("مفيش صورة",img!=0);assertEquals("previewLayout بيغلب الصورة وبيطلع فاضي",0,p.getAttributeResourceValue(A,"previewLayout",0));
      android.graphics.drawable.Drawable d=app.getDrawable(img);assertEquals("نسبة الصورة",want[i],d.getIntrinsicWidth()/(double)d.getIntrinsicHeight(),0.1);assertTrue("صغيرة",d.getIntrinsicHeight()>100);}System.out.println("✓ صورة الودجت في القايمة");}
  @Test @Config(sdk=24) public void p24()throws Exception{all();}
  @Test @Config(sdk=31) public void p31()throws Exception{all();}
  @Test @Config(sdk=36) public void p36()throws Exception{all();}
  @Test @Config(sdk=24) public void s24()throws Exception{sets();}
  @Test @Config(sdk=29) public void s29()throws Exception{sets();}
  @Test @Config(sdk=31) public void s31()throws Exception{sets();}
  @Test @Config(sdk=36) public void s36()throws Exception{sets();}
}
