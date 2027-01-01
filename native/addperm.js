// Runs after cap sync. Fine location is optional and requested only by the location screen.
const fs = require('fs');
const m = 'android/app/src/main/AndroidManifest.xml';
let s = fs.readFileSync(m, 'utf8');
for (const p of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_MEDIA_PLAYBACK', 'USE_EXACT_ALARM', 'WAKE_LOCK', 'RECORD_AUDIO']) {
  if (!s.includes('android.permission.' + p + '"'))
    s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.' + p + '" />\n</manifest>');
}
if (!s.includes('android.hardware.location.gps"'))
  s = s.replace('</manifest>', '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n</manifest>');
// (٢٧ ديسمبر ٢٠٢٦) «سمّعني»: الميكروفون بيتطلب لما المستخدم يضغط بس، واللي هاتفه من غيره يفضل يقدر ينزّل التطبيق
if (!s.includes('android.hardware.microphone"'))
  s = s.replace('</manifest>', '    <uses-feature android:name="android.hardware.microphone" android:required="false" />\n</manifest>');
fs.writeFileSync(m, s);
// محرّك نموذج التلاوة. 1.24.3 بالذات: 1.23 وأقدم ما بيفتحش النموذج، و1.32 فيه إحصائيات بتتبعت لمايكروسوفت. ما يتغيّرش من غير ما يتجرّب ويتفحص الـmanifest بتاعه.
// المكتبة مضغوطة جوّه الـAPK (٣٦ ميجا ← ٩). (٢٩ ديسمبر ٢٠٢٦) وبالأربع معالجات كلهم: ١٩٣ شالت x86 (32-bit)، فـGoogle Play طلّع أجهزته من الدعم.
// رموز المكتبات في الـAAB (debugSymbolLevel) محتاجة NDK بنفس رقم ndkVersion، ومن غيره Gradle بيعدّيها ساكت: خطوة «NDK» في build-apk.yml.
// libonnxruntime.so نازلة من مايكروسوفت من غير رموز، فبتتساب زي ما هي (keepDebugSymbols)؛ من غيرها بيتضاف ٤٩ ميجا «رموز» فاضية. الرموز الحقيقية لـlibonnxruntime4j_jni.so بس.
const g = 'android/app/build.gradle';
let b = fs.readFileSync(g, 'utf8');
if (!b.includes('onnxruntime-android')) {
  b += "\ndependencies { implementation 'com.microsoft.onnxruntime:onnxruntime-android:1.24.3' }\nandroid.packagingOptions { jniLibs { useLegacyPackaging = true; keepDebugSymbols += ['**/libonnxruntime.so'] } }\nandroid { ndkVersion '27.0.12077973'; buildTypes { release { ndk { debugSymbolLevel 'SYMBOL_TABLE' } } } }\n";
  fs.writeFileSync(g, b);
}
console.log('app permissions ok');

// (١ يناير ٢٠٢٧) إعدادات Capacitor بالحرف ومعاها useLegacyBridge، لمكوّن العرض من ٨٣ لـ١٠٩ بس. السبب في MainActivity.safeReplies
{
  const a = 'android/app/src/main/assets/', f = 'capacitor.config.json';
  if (fs.existsSync(a + f)) {
    const c = JSON.parse(fs.readFileSync(a + f, 'utf8'));
    fs.mkdirSync(a + 'bridge83', { recursive: true });
    fs.writeFileSync(a + 'bridge83/' + f, JSON.stringify({ ...c, android: { ...c.android, useLegacyBridge: true } }));
  }
}

// bundle the subscription ringtone into res/raw so the notification channel can use it
try {
  const raw = 'android/app/src/main/res/raw';
  fs.mkdirSync(raw, { recursive: true });
  fs.copyFileSync('www/audio/awbah_sub_ring.wav', raw + '/awbah_sub_ring.wav');
  console.log('ringtone ok');
} catch (e) { console.log('ringtone copy skipped: ' + e.message); }
