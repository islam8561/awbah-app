# (بعد ١٦٨) قواعد R8 لـ«أوبة» — بتتضاف على android/app/proguard-rules.pro في الـworkflow.
# Capacitor نفسه بيجيب قواعد الإضافات (@CapacitorPlugin / @PluginMethod) من consumerProguardFiles.

# كود التطبيق (الإضافة، الودجت، الخدمات، شاشة الذكر): صغير، وبيتنادى من الـmanifest ومن JS بالاسم
-keep class com.awbah.app.** { *; }
# جسر الصفحة مع أندرويد
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable

# «سمّعني»: مكتبة C++ بتنادي كلاسات Java بالاسم
-keep class ai.onnxruntime.** { *; }

# إضافة Firebase Authentication فيها دعم فيسبوك اختياري ومكتبته مش موجودة عندنا
-dontwarn com.facebook.CallbackManager$Factory
-dontwarn com.facebook.CallbackManager
-dontwarn com.facebook.FacebookCallback
-dontwarn com.facebook.login.LoginManager
