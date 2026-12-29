package com.awbah.app;
import android.content.pm.*;import org.junit.*;import org.junit.runner.RunWith;import org.robolectric.*;import org.robolectric.annotation.*;import org.robolectric.util.ReflectionHelpers;
import static org.robolectric.Shadows.shadowOf;import static org.junit.Assert.*;
/** (٢٩ ديسمبر) شاشة «انتقل إلى المتجر» بتظهر للنسخة الموقّعة بمفتاحنا بس: نسخة المتجر (مفتاح جوجل) ما ينفعش يتقال لصاحبها احذف التطبيق */
@RunWith(RobolectricTestRunner.class) @Config(application=android.app.Application.class)
public class StoreKeyTest{
  void all()throws Exception{android.content.Context c=RuntimeEnvironment.getApplication();byte[] cert="abc".getBytes("UTF-8");String abc="A9993E364706816ABA3E25717850C26C9CD0D89D";
    assertEquals(abc,AwbahNativePlugin.certSha1(cert));assertEquals(40,AwbahNativePlugin.OWN_SHA1.length());
    PackageInfo p=shadowOf(c.getPackageManager()).getInternalMutablePackageInfo(c.getPackageName());Signature[] s={new Signature(cert)};p.signatures=s;
    if(android.os.Build.VERSION.SDK_INT>=28){SigningInfo i=org.robolectric.shadow.api.Shadow.newInstanceOf(SigningInfo.class);shadowOf(i).setSignatures(s);p.signingInfo=i;}
    assertTrue("نفس المفتاح",AwbahNativePlugin.signedBy(c,abc));assertFalse("مفتاح تاني = مش نسختنا",AwbahNativePlugin.ownKey(c));
    p.signatures=null;if(android.os.Build.VERSION.SDK_INT>=28)p.signingInfo=null;assertFalse("من غير توقيع: لأ، ومن غير وقوع",AwbahNativePlugin.ownKey(c));}
  @Test @Config(sdk=24) public void a24()throws Exception{all();}
  @Test @Config(sdk=28) public void a28()throws Exception{all();}
  @Test @Config(sdk=34) public void a34()throws Exception{all();}
  @Test @Config(sdk=36) public void a36()throws Exception{all();}
}
