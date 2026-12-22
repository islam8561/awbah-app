package com.awbah.app;
import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import java.util.*;
@RunWith(RobolectricTestRunner.class) @LooperMode(LooperMode.Mode.PAUSED) @Config(application=android.app.Application.class,instrumentedPackages={"com.awbah.app"},shadows={Sim.FgShadow.class})
public class Sleep2Test extends Sim{
  @Test @Config(sdk=24) public void full24()throws Exception{sleep("full",17);}
  @Test @Config(sdk=29) public void def29()throws Exception{sleep("def",17);}
  @Test @Config(sdk=31) public void rp31()throws Exception{sleep("rp",5);}
  @Test @Config(sdk=34) public void off34()throws Exception{sleep("off",5);}
}
