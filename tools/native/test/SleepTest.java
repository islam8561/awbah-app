package com.awbah.app;
import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import java.util.*;
/** الموبايل نايم والتطبيق ما بيتفتحش: كل أذان وإقامة وذكر وإشعار لازم ييجي مرة واحدة في وقته */
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=android.app.Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class})
public class SleepTest extends Sim{
  @Test @Config(sdk=34) public void full34()throws Exception{sleep("full",30);}
  @Test @Config(sdk=36) public void plain36()throws Exception{sleep("full_plainiq",18);}
}
