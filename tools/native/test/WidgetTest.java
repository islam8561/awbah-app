package com.awbah.app;
import android.app.*;import android.appwidget.*;import android.content.*;import android.view.*;import android.widget.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import org.robolectric.shadows.*;import java.util.*;import org.json.*;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** الودجت بكل الأشكال والأوقات والمقاسات بيترسم فعلًا، والإشعار الثابت كمان، والسبحة بتعدّ */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class})
public class WidgetTest extends Sim{
  int n=0;View show(RemoteViews v){n++;return v.apply(app,new FrameLayout(app));}
  String tx(View v,int id){return String.valueOf(((TextView)v.findViewById(id)).getText());}
  void all()throws Exception{String raw=read("new_full.json");long t0=day0(J(raw),0,30);boot(t0);
    show(WidgetUi.full(app,null,PrayerCore.state(null,t0),t0,1,0));show(WidgetUi.small(app,null,PrayerCore.state(null,t0),t0));show(WidgetUi.tasbih(app,null,1,t0));
    for(String src:new String[]{"new_full.json","old_full.json"})for(String m:new String[]{"auto","light","dark","rose","lilac","peach"}){JSONObject d=J(read(src));d.getJSONObject("wg").put("m",m);
      for(int q=0;q<48;q+=(android.os.Build.VERSION.SDK_INT==34?1:5)){long t=t0+q*HOUR/2;PrayerCore.State st=PrayerCore.state(d,t);assertTrue("target "+fmt(t),st.target>t);
        for(int h:new int[]{0,90,140,220}){View v=show(WidgetUi.full(app,d,st,t,1,h));assertEquals(st.nm.isEmpty()?st.label:st.nm+"، "+st.shortLabel,tx(v,R.id.w_label));
          if(h==0||h==220)for(int i=0;i<5;i++){assertFalse("اسم فاضي "+fmt(t),tx(v,WidgetUi.NAME[i]).isEmpty());assertFalse("وقت فاضي "+fmt(t),tx(v,WidgetUi.TIME[i]).isEmpty());}}
        View s=show(WidgetUi.small(app,d,st,t));assertEquals(st.name,tx(s,R.id.s_name));show(WidgetUi.tasbih(app,d,1,t));}}
    // (بعد ١٨٣) كل مظهر ولون بيترسم على كل نسخة أندرويد (التباين والأخضر في ColorTest)
    for(String look:ColorTest.LOOKS)for(String th:ColorTest.THEMES){JSONObject d=J(raw);d.put("look",look).put("theme",th);for(long t:new long[]{t0,t0+12*HOUR,t0+17*HOUR+30*MIN}){PrayerCore.State st=PrayerCore.state(d,t);show(WidgetUi.full(app,d,st,t,1,0));show(WidgetUi.small(app,d,st,t));show(WidgetUi.tasbih(app,d,1,t));}}
    // ودجت متضاف فعلًا + السبحة
    PrayerCore.save(app,raw);ShadowAppWidgetManager sw=shadowOf(AppWidgetManager.getInstance(app));int id=sw.createWidget(PrayerWidget.class,R.layout.widget_prayer);int id2=sw.createWidget(PrayerWidgetSmall.class,R.layout.widget_small);
    assertEquals(2,WidgetUi.count(app));PrayerCore.refresh(app);after();assertFalse(tx(sw.getViewFor(id),R.id.w_label).isEmpty());assertFalse(tx(sw.getViewFor(id2),R.id.s_name).isEmpty());
    for(String a:new String[]{WidgetUi.A_OPEN,WidgetUi.A_TAP,WidgetUi.A_TAP,WidgetUi.A_TAP,WidgetUi.A_UNDO,WidgetUi.A_NEXT,WidgetUi.A_TAP}){app.sendBroadcast(new Intent(app,PrayerReceiver.class).setAction(a).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id));ShadowLooper.idleMainLooper();}
    JSONObject tk=WidgetUi.take(app);JSONObject day=tk.getJSONObject(WidgetUi.dayKey(now()));JSONArray l=J(raw).getJSONObject("tb").getJSONArray("l");assertEquals(2,day.getInt(l.getJSONObject(0).getString("id")));assertEquals(1,day.getInt(l.getJSONObject(1).getString("id")));assertEquals(0,WidgetUi.take(app).length());
    app.sendBroadcast(new Intent(app,PrayerReceiver.class).setAction(WidgetUi.A_BACK).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id));ShadowLooper.idleMainLooper();
    // الإشعار الثابت وزرار الإسكات
    Notification x=shadowOf(nm).getNotification(PrayerCore.NOTIF_ID);assertNotNull(x);assertEquals("🔕 إسكات ٣٠ دقيقة",String.valueOf(x.actions[0].title));if(x.contentView!=null)x.contentView.apply(app,new FrameLayout(app));
    app.sendBroadcast(new Intent(app,PrayerReceiver.class).setAction(PrayerCore.ACTION_MUTE));ShadowLooper.idleMainLooper();assertTrue(PrayerCore.muted(app));x=shadowOf(nm).getNotification(PrayerCore.NOTIF_ID);assertEquals("إلغاء الإسكات",String.valueOf(x.actions[0].title));
    app.sendBroadcast(new Intent(app,PrayerReceiver.class).setAction(PrayerCore.ACTION_UNMUTE));ShadowLooper.idleMainLooper();assertFalse(PrayerCore.muted(app));
    System.out.println("✓ الودجت API "+android.os.Build.VERSION.SDK_INT+": "+n+" رسمة");}
  @Test @Config(sdk=24) public void w24()throws Exception{all();}
  @Test @Config(sdk=29) public void w29()throws Exception{all();}
  @Test @Config(sdk=34) public void w34()throws Exception{all();}
  @Test @Config(sdk=36) public void w36()throws Exception{all();}
}
