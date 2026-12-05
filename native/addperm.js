// runs after "cap sync" (see package.json): adds the permissions the media notification service needs
const fs = require('fs');
const m = 'android/app/src/main/AndroidManifest.xml';
let s = fs.readFileSync(m, 'utf8');
for (const p of ['FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_MEDIA_PLAYBACK', 'USE_EXACT_ALARM', 'WAKE_LOCK']) {
  if (!s.includes('android.permission.' + p + '"'))
    s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.' + p + '" />\n</manifest>');
}
fs.writeFileSync(m, s);
console.log('media permissions ok');

// bundle the subscription ringtone into res/raw so the notification channel can use it
try {
  const raw = 'android/app/src/main/res/raw';
  fs.mkdirSync(raw, { recursive: true });
  fs.copyFileSync('www/audio/awbah_sub_ring.wav', raw + '/awbah_sub_ring.wav');
  console.log('ringtone ok');
} catch (e) { console.log('ringtone copy skipped: ' + e.message); }
