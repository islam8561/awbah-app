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
