package com.awbah.app;
import android.app.*;import android.content.*;import android.net.Uri;import com.getcapacitor.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.io.*;import java.lang.reflect.*;import java.util.*;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** كل دوال الإضافة اللي الصفحة بتناديها: من غير بيانات، وببيانات غلط، وبالبيانات الطبيعية: ولا واحدة تقع، وكل واحدة ترد مرة واحدة */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,ActTest.SwShadow.class})
public class PlugTest extends Sim{
  static List<String> resp=Collections.synchronizedList(new ArrayList<>());
  static class MH extends MessageHandler{MH(Bridge b){super(b,b.getWebView(),null);}@Override public void sendResponseMessage(PluginCall c,PluginResult ok,PluginResult er){synchronized(resp){resp.add(c.getMethodName()+(er!=null?" ✗ "+er:" ✓ "+(ok==null?"":ok.toString())));}}}
  void all()throws Exception{String raw=read("new_full.json");JSONObject d=J(raw);long t0=day0(d,9,0);boot(t0);
    if(android.os.Build.VERSION.SDK_INT>=26){android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);}
    ActivityController<MainActivity> c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();
    AwbahNativePlugin P=AwbahNativePlugin.INST;assertNotNull("الإضافة اتسجّلت",P);MH mh=new MH(P.getBridge());
    File pdf=new File(app.getFilesDir(),"t.pdf");try(FileOutputStream o=new FileOutputStream(pdf)){o.write(new byte[700000]);}
    String u=Uri.fromFile(pdf).toString();
    List<Method> ms=new ArrayList<>();for(Method m:AwbahNativePlugin.class.getDeclaredMethods())if(m.isAnnotationPresent(PluginMethod.class)&&!m.getName().startsWith("$$"))ms.add(m);ms.sort(Comparator.comparing(Method::getName));assertEquals(53,ms.size());
    assertTrue("reminderClip is exposed to the app",ms.stream().anyMatch(m->m.getName().equals("reminderClip")));
    assertTrue("areaName is exposed to the app",ms.stream().anyMatch(m->m.getName().equals("areaName")));
    Map<String,String> good=new HashMap<>();good.put("reminderClip","{\"name\":\"wird_ayah\"}");good.put("previewNote","{\"k\":\"s\",\"title\":\"أذكار الصباح\",\"body\":\"\"}");good.put("savePic","{\"data\":\"/9j/4AAQ\",\"name\":\"t.jpg\"}");good.put("areaName","{\"lat\":28.496,\"lng\":30.8}");good.put("sync",new JSONObject().put("data",raw).toString());good.put("adhanPlay","{\"at\":"+(now()-1000)+",\"voice\":\"qatami\",\"fajr\":false,\"cut\":27750}");good.put("adhanMark","{\"at\":"+now()+"}");good.put("say","{\"clips\":\"t10,p1\"}");
    good.put("media","{\"playing\":true,\"title\":\"الفاتحة\",\"artist\":\"الحصري\"}");good.put("volKeys","{\"on\":true}");good.put("dim","{\"on\":true}");good.put("keepOn","{\"on\":true}");good.put("full","{\"on\":true}");good.put("bars","{\"top\":\"#f6f2e6\",\"bottom\":\"#0f3d2e\"}");good.put("mute","{\"min\":30}");good.put("testAdhan","{\"sec\":60}");good.put("testAzkar","{\"sec\":60,\"k\":\"m\"}");
    good.put("openUpdate","{\"play\":true,\"url\":\"https://example.org/a.apk\"}");good.put("openLink","{\"url\":\"mailto:a@example.org\"}");good.put("widgetPin","{\"k\":\"small\"}");good.put("adhanRemove","{\"id\":\"custom/c1\"}");
    good.put("pdfChunk","{\"uri\":\""+u+"\",\"offset\":524288,\"len\":524288}");good.put("pdfOpen","{\"uri\":\""+u+"\"}");good.put("pdfImport","{\"uri\":\""+u+"\"}");good.put("pdfDelete","{\"uri\":\""+u+"x\"}");good.put("pdfForget","{\"uri\":\""+u+"\"}");
    String[] odd={"{}","{\"name\":\"adhan\",\"lat\":91.5,\"lng\":-181.5,\"on\":\"x\",\"min\":\"a\",\"at\":\"b\",\"data\":\"مش جيسون\",\"clips\":\"zz\",\"url\":\"javascript:1\",\"uri\":\"content://no/such\",\"id\":\"../../x\",\"offset\":-5,\"len\":-1,\"k\":5,\"voice\":7,\"cut\":\"q\",\"sec\":\"w\",\"top\":\"zzz\",\"bottom\":\"\",\"title\":null}"};
    int calls=0;Set<String> late=new HashSet<>(Arrays.asList("pickAdhan","pickPdf"));
    for(int round=0;round<3;round++)for(Method m:ms){String arg=round==0?good.getOrDefault(m.getName(),"{}"):odd[round-1];int before=resp.size();calls++;
      try{m.invoke(P,new PluginCall(mh,"AwbahNative","cb"+calls,m.getName(),new JSObject(arg)));}catch(InvocationTargetException e){Throwable x=e.getCause();StringBuilder b=new StringBuilder();for(StackTraceElement s:x.getStackTrace())if(s.getClassName().startsWith("com.awbah")&&b.length()<300)b.append(" < "+s);bad.add(m.getName()+" وقعت مع "+arg+": "+x+b);continue;}
      after();for(int i=0;i<200&&(m.getName().equals("clockInfo")||m.getName().equals("savePic")||m.getName().equals("areaName"))&&resp.size()==before;i++)Thread.sleep(20);
      int got=resp.size()-before;
      if(m.getName().equals("reminderClip")&&got==1){
        String reply=resp.get(before);
        if(round==0)assertTrue("packaged clip returned",reply.contains("\"data\"")&&reply.length()>100);
        else assertTrue("other resources cannot be read",reply.contains("✗"));
      }
      if(!late.contains(m.getName())&&got!=1)bad.add(m.getName()+" ردّت "+got+" مرة");
      if(round==0&&got==1&&resp.get(resp.size()-1).contains("✗")&&!m.getName().equals("pdfRead")&&!m.getName().equals("savePic"))bad.add("رفضت بيانات سليمة: "+resp.get(resp.size()-1));}
    // (1.1.1) WebView أقدم من ١٤٠: مكان الشريطين بلون الصفحة مش أبيض
    P.bars(new PluginCall(mh,"A","b","bars",new JSObject("{\"top\":\"#f6f2e6\",\"bottom\":\"#0f3d2e\",\"page\":\"#fffdf7\"}")));after();android.graphics.drawable.Drawable bg=P.getActivity().getWindow().getDecorView().getBackground();
    if(!(bg instanceof AwbahNativePlugin.BarFill)||((AwbahNativePlugin.BarFill)bg).top!=0xFFF6F2E6||((AwbahNativePlugin.BarFill)bg).bottom!=0xFF0F3D2E||((AwbahNativePlugin.BarFill)bg).page!=0xFFFFFDF7)bad.add("مكان الشريطين مش بلون الصفحة: "+bg);
    // قراية الكتاب من أوله لآخره
    int b0=resp.size();P.pdfOpen(new PluginCall(mh,"A","o","pdfOpen",new JSObject("{\"uri\":\""+u+"\"}")));String id=J(resp.get(b0).substring(resp.get(b0).indexOf('{'))).optString("id",J(resp.get(b0).substring(resp.get(b0).indexOf('{'))).optJSONObject("data")==null?"":J(resp.get(b0).substring(resp.get(b0).indexOf('{'))).getJSONObject("data").optString("id"));int tot=0;
    for(int i=0;i<5;i++){int bb=resp.size();P.pdfRead(new PluginCall(mh,"A","r","pdfRead",new JSObject("{\"id\":\""+id+"\",\"len\":300000}")));String s=resp.get(bb);if(s.contains("✗"))break;java.util.regex.Matcher mm=java.util.regex.Pattern.compile("\"read\":(\\d+)").matcher(s);assertTrue(s.substring(0,Math.min(200,s.length())),mm.find());tot+=Integer.parseInt(mm.group(1));}
    if(tot!=700000)bad.add("قراية الكتاب: "+tot);
    c.pause().stop().destroy();System.out.println((bad.isEmpty()?"✓ ":"✗ ")+"دوال الإضافة API "+android.os.Build.VERSION.SDK_INT+": "+ms.size()+" دالة × ٣ = "+calls+" نداء · مشاكل "+bad.size());for(String s:bad)System.out.println("  ✗ "+s);assertTrue(bad.toString(),bad.isEmpty());}
  @Before public void z(){resp.clear();}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=29) public void a29()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
}
