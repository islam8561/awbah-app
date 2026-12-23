package com.awbah.app;
import android.content.*;import android.content.res.ColorStateList;import android.graphics.*;import android.graphics.drawable.*;import android.view.*;import android.widget.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import java.io.*;import java.util.*;import org.json.*;
import static org.junit.Assert.*;
/** (بعد ١٨٣) ألوان الودجت وشاشة الذكر الكاملة مع كل مظهر ولون: من الرسمة نفسها، مش من الأرقام المكتوبة.
    ١) كل كلام ≥ ٤٫٥ على أي خلفية هاتف (سودا أو بيضا، لأن الودجت شفاف سنة) وكل شكل ملوّن ≥ ٣.
    ٢) مفيش أخضر غير مع «أوبة» و«زمردي».   ٣) كل مظهر ولون ليه شكل بيبان، والنهار غير الليل.
    SHOTS=فولدر بيحفظ صور (Robolectric بيرسم بمحرك أندرويد نفسه). */
@RunWith(RobolectricTestRunner.class) @GraphicsMode(GraphicsMode.Mode.NATIVE) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=android.app.Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class})
public class ColorTest extends Sim{
  static final String[] LOOKS={"awbah","paper","sky","rose"},THEMES={"awbah","teal","blue","rose","sand","slate","maroon"},MODES={"auto","light","dark","rose","lilac","peach"};
  final TreeMap<String,Double> weak=new TreeMap<>();final TreeSet<String> err=new TreeSet<>();int n=0;View top;
  static int over(int top,int base){float a=Color.alpha(top)/255f;return Color.rgb(Math.round(Color.red(top)*a+Color.red(base)*(1-a)),Math.round(Color.green(top)*a+Color.green(base)*(1-a)),Math.round(Color.blue(top)*a+Color.blue(base)*(1-a)));}
  static double lin(int v){double x=v/255.0;return x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4);}
  static double lum(int c){return 0.2126*lin(Color.red(c))+0.7152*lin(Color.green(c))+0.0722*lin(Color.blue(c));}
  static double cr(int a,int b){double x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
  /** ألوان الخلفية: لون واحد، أو طرفين التدريج */
  static int[] fill(Drawable d){if(d instanceof ColorDrawable)return new int[]{((ColorDrawable)d).getColor()};if(!(d instanceof GradientDrawable))return null;GradientDrawable g=(GradientDrawable)d;int[] c=g.getColors();if(c!=null)return c;ColorStateList s=g.getColor();return s==null?null:new int[]{s.getDefaultColor()};}
  static int stroke(Drawable d)throws Exception{GradientDrawable g=(GradientDrawable)d;java.lang.reflect.Field f=GradientDrawable.class.getDeclaredField("mStrokePaint");f.setAccessible(true);Paint p=(Paint)f.get(g);return p==null?0:p.getColor();}
  /** أخضر باين: الدرجة بين ٧٥ و١٧٥ والتشبّع واضح (الكلام الأسود المايل سنة للأخضر مش محسوب) */
  static boolean green(int c){float[] h=new float[3];Color.colorToHSV(c,h);return Color.alpha(c)>40&&h[0]>75&&h[0]<175&&h[1]>0.25&&h[2]>0.2&&h[1]*h[2]>0.15;}
  void low(String at,String k,double v,double need){String x=at.replaceAll("@.*","");weak.merge(k,v,Math::min);if(v<need)err.add("تباين "+x+" "+k+" "+String.format(Locale.US,"%.2f",v));}
  /** يمشي على الرسمة كلها؛ bases = الألوان اللي ورا العنصر (واحد لكل خلفية هاتف وكل طرف تدريج) */
  void walk(String at,View v,List<Integer> bases,boolean noGreen)throws Exception{if(v.getVisibility()!=View.VISIBLE)return;n++;
    String id="";try{id=v.getResources().getResourceEntryName(v.getId());}catch(Exception e){}
    Drawable b=v.getBackground();int[] f=fill(b);List<Integer> now=bases;
    if(f!=null){now=new ArrayList<>();for(int c:f){if(noGreen&&green(c))err.add("أخضر "+at+" "+id+" "+Integer.toHexString(c));if(Color.alpha(c)==0){now=bases;continue;}for(int x:bases){int o=over(c,x);now.add(o);if(Color.alpha(c)==255&&v!=top)low(at,"شكل "+id,cr(o,x),3);}}
      if(b instanceof GradientDrawable&&id.equals("t_ring")){int s=stroke(b);if(noGreen&&green(s))err.add("أخضر "+at+" "+id);for(int x:bases)low(at,"شكل "+id,cr(over(s,x),x),3);}}
    if(v instanceof TextView){String t=String.valueOf(((TextView)v).getText());int c=((TextView)v).getCurrentTextColor();boolean emo=id.isEmpty()&&t.codePoints().noneMatch(Character::isLetterOrDigit);
      if(!t.trim().isEmpty()&&!emo){if(noGreen&&green(c))err.add("أخضر "+at+" "+id+" "+Integer.toHexString(c));for(int x:now)low(at,"كلام "+id,cr(over(c,x),x),4.5);}}
    if(v instanceof ViewGroup)for(int i=0;i<((ViewGroup)v).getChildCount();i++)walk(at,((ViewGroup)v).getChildAt(i),now,noGreen);}
  static final List<Integer> WALLS=Arrays.asList(Color.BLACK,Color.WHITE);
  static boolean greenOk(String look,String th){return (look.equals("awbah")||look.equals("sky"))&&(th.equals("awbah")||th.equals("teal"));}
  void shot(View v,String name,int w,int h,int wall)throws Exception{String out=System.getProperty("sim.shots");if(out==null)out=System.getenv("SHOTS");if(out==null||out.isEmpty())return;float d=app.getResources().getDisplayMetrics().density;int W=Math.round(w*d),H=Math.round(h*d),P=Math.round(10*d);
    FrameLayout box=new FrameLayout(app);box.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);box.setBackgroundColor(wall);box.setPadding(P,P,P,P);box.addView(v,new FrameLayout.LayoutParams(W,H));
    box.measure(View.MeasureSpec.makeMeasureSpec(W+2*P,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(H+2*P,View.MeasureSpec.EXACTLY));box.layout(0,0,W+2*P,H+2*P);
    Bitmap bm=Bitmap.createBitmap(W+2*P,H+2*P,Bitmap.Config.ARGB_8888);box.draw(new Canvas(bm));new File(out).mkdirs();try(FileOutputStream o=new FileOutputStream(new File(out,name+".png"))){bm.compress(Bitmap.CompressFormat.PNG,100,o);}}
  JSONObject data(String look,String th,String m)throws Exception{JSONObject d=J(read("new_full.json"));d.put("look",look).put("theme",th);d.getJSONObject("wg").put("m",m);return d;}
  @Test @Config(sdk=34,qualifiers="ar-w411dp-h891dp-xhdpi") public void widget()throws Exception{
    JSONObject d0=J(read("new_full.json"));long day=day0(d0,12,30);boot(day);org.json.JSONArray p=WidgetUi.today(d0,day).getJSONArray("p");
    long[] at={day,p.getJSONArray(4).getLong(2)+20*MIN,p.getJSONArray(5).getLong(2)+90*MIN};String[] an={"نهار","غروب","ليل"};String[] af={"day","dusk","night"};
    Map<String,String> seen=new TreeMap<>();
    for(String look:LOOKS)for(String th:THEMES)for(String m:MODES)for(int i=0;i<3;i++){if(!m.equals("auto")&&i>0)continue;
      if((look.equals("rose")||look.equals("paper"))&&!th.equals("awbah")&&!th.equals("blue"))continue;
      JSONObject d=data(look,th,m);PrayerCore.State st=PrayerCore.state(d,at[i]);String w=look+"/"+th+"/"+m+"/"+an[i];boolean ng=!greenOk(look,th)||!(m.equals("auto")||m.equals("light"));
      View f=WidgetUi.full(app,d,st,at[i],1,0).apply(app,new FrameLayout(app)),s=WidgetUi.small(app,d,st,at[i]).apply(app,new FrameLayout(app)),t=WidgetUi.tasbih(app,d,1,at[i]).apply(app,new FrameLayout(app));
      walk(w+"@كبير",top=f,WALLS,ng);walk(w+"@صغير",top=s,WALLS,ng);walk(w+"@سبحة",top=t,WALLS,ng);
      seen.put(w,Arrays.toString(fill(f.getBackground()))+((TextView)f.findViewById(R.id.w_city)).getCurrentTextColor()+"|"+Arrays.toString(fill(s.findViewById(R.id.s_count).getBackground())));
      if(look.equals("sky")||(!look.equals("awbah")&&!th.equals("awbah")))continue;String nm=look+"-"+th+"-"+m+"-"+af[i];
      shot(f,"full-"+nm,360,190,i==0?0xFFB9C6CE:0xFF3A4750);shot(s,"small-"+nm,150,150,i==0?0xFFB9C6CE:0xFF3A4750);if(m.equals("auto")&&i!=1)shot(t,"tasbih-"+nm,360,190,i==0?0xFFB9C6CE:0xFF3A4750);}
    View v=WidgetUi.full(app,null,PrayerCore.state(null,day),day,1,0).apply(app,new FrameLayout(app));walk("من غير بيانات@كبير",top=v,WALLS,false);say("الودجت");
    // المظهر واللون بيبانوا في الودجت، و«اللون» مالوش أثر مع الوردي والورق (زي الصفحة)، و«سماء» زي «أوبة»
    for(String th:THEMES)if(!th.equals("awbah"))assertNotEquals("اللون "+th+" مش باين بالنهار",seen.get("awbah/awbah/auto/نهار"),seen.get("awbah/"+th+"/auto/نهار"));
    for(String look:new String[]{"paper","rose"})for(String a:an){assertNotEquals("المظهر "+look+" مش باين "+a,seen.get("awbah/awbah/auto/"+a),seen.get(look+"/awbah/auto/"+a));assertEquals(seen.get(look+"/awbah/auto/"+a),seen.get(look+"/blue/auto/"+a));}
    for(String th:THEMES)for(String a:an)assertEquals(seen.get("awbah/"+th+"/auto/"+a),seen.get("sky/"+th+"/auto/"+a));
    for(String look:LOOKS){String k=look+"/awbah/";assertEquals("«فاتح» = شكل النهار",seen.get(k+"auto/نهار"),seen.get(k+"light/نهار"));assertEquals("«داكن» = شكل الليل",seen.get(k+"auto/ليل"),seen.get(k+"dark/نهار"));
      assertEquals(3,new HashSet<>(Arrays.asList(seen.get(k+"auto/نهار"),seen.get(k+"auto/غروب"),seen.get(k+"auto/ليل"))).size());
      for(String m:new String[]{"rose","lilac","peach"})assertEquals("الشكل الثابت ما بيتغيّرش",seen.get("awbah/awbah/"+m+"/نهار"),seen.get(k+m+"/نهار"));}
    // بيانات من غير look/theme = «أوبة»
    JSONObject d=data("awbah","awbah","auto");d.remove("look");d.remove("theme");v=WidgetUi.full(app,d,PrayerCore.state(d,day),day,1,0).apply(app,new FrameLayout(app));assertEquals(0xFF1B6E47,((TextView)v.findViewById(R.id.w_city)).getCurrentTextColor());assertTrue(err.size()+" غلطة",err.isEmpty());}
  /** صورتين قايمة الودجت في الهاتف (previewImage)، من الرسمة نفسها ومن غير اسم حد. لو شكل الودجت اتغيّر: SHOTS=فولدر … ColorTest، وبعدها tools/native/preview.py الفولدر */
  @Test @Config(sdk=34,qualifiers="ar-w411dp-h891dp-xxhdpi") public void preview()throws Exception{TimeZone.setDefault(TimeZone.getTimeZone("Africa/Cairo"));
    JSONObject d=data("awbah","awbah","light");d.remove("nm");long t=day0(d,13,10);boot(t);PrayerCore.State st=PrayerCore.state(d,t);assertEquals("",st.nm);
    View f=WidgetUi.full(app,d,st,t,1,0).apply(app,new FrameLayout(app)),s=WidgetUi.small(app,d,st,t).apply(app,new FrameLayout(app));
    ((TextView)f.findViewById(R.id.w_clock)).setText("١:١٠");/* الساعة بتتكتب لما الودجت يبقى على شاشة بس */shot(f,"wprev_full",330,174,0);shot(s,"wprev_small",150,150,0);}
  @Test @Config(sdk=34,qualifiers="ar-w411dp-h891dp-xhdpi") public void dhikr()throws Exception{
    JSONObject d0=J(read("new_full.json"));boot(day0(d0,12,30));Set<Integer> bg=new HashSet<>();
    for(String look:new String[]{"awbah","paper","rose"})for(String th:THEMES){if(!look.equals("awbah")&&!th.equals("awbah"))continue;PrayerCore.save(app,data(look,th,"auto").toString());
      DhikrActivity a=Robolectric.buildActivity(DhikrActivity.class,DhikrIntent()).setup().get();ViewGroup root=(ViewGroup)((ViewGroup)a.findViewById(android.R.id.content)).getChildAt(0);
      walk("ذكر "+look+"/"+th+"@",top=root,WALLS,!greenOk(look,th));bg.add(((ColorDrawable)root.getBackground()).getColor());((ViewGroup)root.getParent()).removeView(root);shot(root,"dhikr-"+look+"-"+th,360,640,Color.BLACK);a.finish();}
    say("شاشة الذكر");assertEquals("كل لون ليه خلفية",7,bg.size());assertTrue(err.size()+" غلطة",err.isEmpty());}
  static Intent DhikrIntent(){return new Intent(RuntimeEnvironment.getApplication(),DhikrActivity.class).putExtra(DhikrActivity.X_TITLE,"أذكار الصباح").putExtra(DhikrActivity.X_TEXT,"حان وقت أذكار الصباح").putExtra(DhikrActivity.X_GO,"").putExtra(DhikrActivity.X_SVC,"");}
  void say(String k){StringBuilder b=new StringBuilder();for(Map.Entry<String,Double> e:weak.entrySet())b.append(" · ").append(e.getKey()).append(' ').append(String.format(Locale.US,"%.2f",e.getValue()));for(String e:err)System.out.println("✗ "+e);System.out.println((err.isEmpty()?"✓ ":"✗ ")+k+": "+n+" عنصر، "+err.size()+" غلطة. الأضعف"+b);}
}
