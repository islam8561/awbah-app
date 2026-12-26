// Runs after cap sync. Fine location is optional and requested only by the location screen.
const fs = require('fs');
const m = 'android/app/src/main/AndroidManifest.xml';
let s = fs.readFileSync(m, 'utf8');
for (const p of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_MEDIA_PLAYBACK', 'USE_EXACT_ALARM', 'WAKE_LOCK']) {
  if (!s.includes('android.permission.' + p + '"'))
    s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.' + p + '" />\n</manifest>');
}
if (!s.includes('android.hardware.location.gps"'))
  s = s.replace('</manifest>', '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n</manifest>');
fs.writeFileSync(m, s);
console.log('app permissions ok');

// bundle the subscription ringtone into res/raw so the notification channel can use it
try {
  const raw = 'android/app/src/main/res/raw';
  fs.mkdirSync(raw, { recursive: true });
  fs.copyFileSync('www/audio/awbah_sub_ring.wav', raw + '/awbah_sub_ring.wav');
  console.log('ringtone ok');
} catch (e) { console.log('ringtone copy skipped: ' + e.message); }
