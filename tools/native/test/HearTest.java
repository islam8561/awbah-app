package com.awbah.app;
import android.app.Application;import com.getcapacitor.*;import org.json.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.android.controller.ActivityController;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.io.*;import java.net.*;import java.util.*;import java.util.concurrent.atomic.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** «سمّعني»: التنزيل (قطع وتكملة وملف بايظ ومسح)، والإذن، والميكروفون بيقف مع الخلفية وأي صوت تاني. ومع HEAR_MODEL وHEAR_PCM: النموذج الحقيقي على صوت حقيقي من الميكروفون للصفحة */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,sdk=34,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class,ActTest.SwShadow.class})
public class HearTest{
  static final List<String> resp=Collections.synchronizedList(new ArrayList<>()),ev=Collections.synchronizedList(new ArrayList<>());
  static class MH extends MessageHandler{MH(Bridge b){super(b,b.getWebView(),null);}@Override public void sendResponseMessage(PluginCall c,PluginResult ok,PluginResult er){(c.getMethodName().equals("addListener")?ev:resp).add(c.getMethodName()+(er!=null?" ✗ "+er:" ✓ "+(ok==null?"":ok.toString())));}}
  ActivityController<MainActivity> c;AwbahHear P;MH mh;Application app;int n=0;
  @Before public void up()throws Exception{resp.clear();ev.clear();app=RuntimeEnvironment.getApplication();android.content.pm.PackageInfo pi=new android.content.pm.PackageInfo();pi.packageName="com.google.android.webview";pi.versionName="143.0.7499.10";ShadowWebView.setCurrentWebViewPackage(pi);
    shadowOf(app.getPackageManager()).setSystemFeature("android.hardware.microphone",true);
    c=Robolectric.buildActivity(MainActivity.class).create().start().postCreate(null).resume().visible();P=(AwbahHear)c.get().getBridge().getPlugin("AwbahHear").getInstance();mh=new MH(P.getBridge());
    for(String e:new String[]{"hear","hearDl","hearEnd"}){PluginCall k=call("addListener","{\"eventName\":\""+e+"\"}");k.setKeepAlive(true);P.addListener(k);}}
  @After public void down(){try{c.pause().stop().destroy();}catch(Exception ignored){}}
  PluginCall call(String m,String a)throws Exception{return new PluginCall(mh,"AwbahHear","c"+(n++),m,new JSObject(a));}
  interface B{boolean ok()throws Exception;}
  void until(String w,B b)throws Exception{for(int i=0;i<600;i++){shadowOf(android.os.Looper.getMainLooper()).idle();if(b.ok())return;Thread.sleep(50);}fail(w+" · الردود "+resp+" · الأحداث "+(ev.size()>6?ev.subList(ev.size()-6,ev.size()):ev));}
  static boolean any(List<String> l,String s){synchronized(l){for(String x:l)if(x.contains(s))return true;return false;}}
  String info()throws Exception{int k=resp.size();P.info(call("info","{}"));return resp.get(k);}
  File dir(){return new File(app.getNoBackupFilesDir(),"hear");}
  ServerSocket srv;final AtomicInteger mode=new AtomicInteger(),hits=new AtomicInteger();final List<String> rng=Collections.synchronizedList(new ArrayList<>());byte[] file;
  /** خادم محلي: ١ = بيقطع في النص أول مرتين، ٢ = بيتجاهل التكملة، ٣ = ملف تاني بنفس الحجم، ٤ = بطيء */
  void one(Socket x){try{BufferedReader in=new BufferedReader(new InputStreamReader(x.getInputStream()));String r=null;for(String l;(l=in.readLine())!=null&&!l.isEmpty();)if(l.toLowerCase().startsWith("range:"))r=l.substring(6).trim();int h=hits.incrementAndGet();rng.add(String.valueOf(r));int from=r!=null&&mode.get()!=2?Integer.parseInt(r.replaceAll("\\D","")):0;byte[] f=file;if(mode.get()==3){f=file.clone();f[7]^=1;}
      OutputStream o=x.getOutputStream();o.write(("HTTP/1.1 "+(from>0?"206 Partial Content":"200 OK")+"\r\nContent-Length: "+(f.length-from)+"\r\nConnection: close\r\n\r\n").getBytes());if(mode.get()==1&&h<=2){o.write(f,from,300000);o.flush();return;}if(mode.get()==4){o.write(f,from,200000);o.flush();Thread.sleep(3000);from+=200000;}o.write(f,from,f.length-from);o.flush();}catch(Exception e){}finally{try{x.shutdownOutput();Thread.sleep(50);x.close();}catch(Exception e){}}}
  void serve()throws Exception{file=new byte[900000];new Random(5).nextBytes(file);srv=new ServerSocket(0,50,InetAddress.getByName("127.0.0.1"));new Thread(()->{try{while(true){Socket x=srv.accept();new Thread(()->one(x)).start();}}catch(Exception e){}}).start();
    AwbahHear.url="http://127.0.0.1:"+srv.getLocalPort()+"/m";AwbahHear.size=file.length;File t=File.createTempFile("hear","x");try(FileOutputStream o=new FileOutputStream(t)){o.write(file);}AwbahHear.sha=AwbahHear.hash(t);t.delete();
    ShadowStatFs.registerStats(dir(),1000000,900000,900000);}
  @Test public void download()throws Exception{serve();assertTrue(info(),info().contains("\"has\":false"));
    mode.set(1);P.get(call("get","{}"));until("النت قطع مرتين وكمّل",()->any(ev,"\"end\":true"));assertEquals("كمّل من مكانه",Arrays.asList("null","bytes=300000-","bytes=600000-"),rng);assertTrue(info().contains("\"has\":true"));
    P.del(call("del","{}"));assertTrue("اتمسح",info().contains("\"has\":false"));assertEquals(0,dir().listFiles().length);
    ev.clear();mode.set(3);P.get(call("get","{}"));until("ملف بصمته غلط بيترفض",()->any(ev,"\"err\":\"bad\""));assertFalse(info().contains("\"has\":true"));assertTrue("والبايظ اتمسح",info().contains("\"part\":0"));
    ev.clear();mode.set(4);P.get(call("get","{}"));until("بدأ",()->any(ev,"\"done\""));P.get(call("get","{}"));P.stopGet(call("stopGet","{}"));until("وقف بطلب المستخدم",()->any(ev,"\"err\":\"stop\""));long had=new File(dir(),"m1.part").length();assertTrue("اللي نزل فضل "+had,had>0);
    ev.clear();rng.clear();mode.set(2);P.get(call("get","{}"));until("خادم من غير تكملة: من الأول وسليم",()->any(ev,"\"end\":true"));assertEquals(Arrays.asList("bytes="+had+"-"),rng);srv.close();
    System.out.println("✓ تنزيل النموذج: قطع وتكملة وبصمة وإيقاف ومسح");}
  @Test public void refuse()throws Exception{P.start(call("start","{}"));assertTrue("من غير ملف",any(resp,"model"));AwbahHear.size=4;dir().mkdirs();try(FileOutputStream o=new FileOutputStream(new File(dir(),"m1.onnx"))){o.write(new byte[4]);}
    resp.clear();P.start(call("start","{}"));shadowOf(android.os.Looper.getMainLooper()).idle();assertTrue("الإذن بيتطلب من الهاتف مش بيبدأ لوحده "+resp,resp.isEmpty());
    shadowOf(app).grantPermissions(android.Manifest.permission.RECORD_AUDIO);P.start(call("start","{}"));until("ملف مش نموذج: رسالة مش وقوع",()->any(resp,"engine"));
    resp.clear();P.start(call("start","{}"));until("ومحاولة تانية بترد",()->any(resp,"engine"));shadowOf((android.app.ActivityManager)app.getSystemService("activity")).setIsLowRamDevice(true);assertTrue(info().contains("\"ok\":false"));System.out.println("✓ من غير ملف أو إذن أو نموذج سليم: رد واضح");}
  @Test public void real()throws Exception{String m=System.getenv("HEAR_MODEL"),pcm=System.getenv("HEAR_PCM");Assume.assumeTrue("محتاج HEAR_MODEL وHEAR_PCM",m!=null&&pcm!=null);
    AwbahHear.size=88307366L;AwbahHear.sha="4767182cd92975869f81a7e32700b14ca2b04e8dc97a15ff220a8697f4639488";dir().mkdirs();java.nio.file.Files.copy(new File(m).toPath(),new File(dir(),"m1.onnx").toPath());assertEquals(AwbahHear.sha,AwbahHear.hash(new File(dir(),"m1.onnx")));
    byte[] raw=java.nio.file.Files.readAllBytes(new File(pcm).toPath());java.nio.FloatBuffer f=java.nio.ByteBuffer.wrap(raw).order(java.nio.ByteOrder.LITTLE_ENDIAN).asFloatBuffer();short[] s=new short[f.remaining()];for(int i=0;i<s.length;i++)s[i]=(short)(f.get(i)*32767);
    AtomicInteger at=new AtomicInteger();ShadowAudioRecord.setSourceProvider(r->new ShadowAudioRecord.AudioRecordSource(){@Override public int readInShortArray(short[] d,int o,int k,boolean b){try{Thread.sleep(k/16);}catch(InterruptedException e){}int p=at.getAndAdd(k);for(int i=0;i<k;i++)d[o+i]=p+i<s.length?s[p+i]:0;return k;}});
    shadowOf(app).grantPermissions(android.Manifest.permission.RECORD_AUDIO);P.start(call("start","{}"));until("بدأ",()->any(resp,"start ✓"));until("٦ ثواني",()->at.get()>16000*6);P.cut(call("cut","{\"ms\":3000}"));int k=ev.size();until("بعد القص",()->ev.size()>k+3);
    P.start(call("start","{}"));assertTrue("استماع واحد بس",any(resp,"busy"));PrintWriter w=new PrintWriter(System.getenv("HEAR_OUT")==null?"/dev/null":System.getenv("HEAR_OUT"));synchronized(ev){for(String x:ev)w.println(x);}w.close();
    c.pause();until("التطبيق راح للخلفية: وقف",()->any(ev,"\"why\":\"pause\""));c.resume();int e=ev.size();Thread.sleep(800);assertEquals("ومفيش حاجة بعد الوقوف",e,ev.size());
    P.start(call("start","{}"));until("ورجع بدأ",()->ev.size()>e);android.media.AudioFocusRequest q=shadowOf((android.media.AudioManager)app.getSystemService("audio")).getLastAudioFocusRequest().audioFocusRequest;java.lang.reflect.Method gl=q.getClass().getMethod("getOnAudioFocusChangeListener");((android.media.AudioManager.OnAudioFocusChangeListener)gl.invoke(q)).onAudioFocusChange(-2);until("الأذان أو أي صوت: وقف",()->any(ev,"\"why\":\"audio\""));
    P.start(call("start","{}"));P.stop(call("stop","{\"free\":true}"));Thread.sleep(500);System.out.println("✓ النموذج الحقيقي من الميكروفون للصفحة: "+k+" حدث");}
}
