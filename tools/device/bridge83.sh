#!/usr/bin/env bash
# تجربة إعداد useLegacyBridge على ملف موقّع موجود من غير بناء: بيغيّر assets/capacitor.config.json في الجديد بس، ويوقّع الاتنين بمفتاح مؤقت
# (القديم كمان، عشان التحديث فوقه يتقبل). الملفات دي للهاتف الوهمي بس وما بتتنشرش.   bridge83.sh <sdk> new.apk old.apk
set -euo pipefail
B=$(ls -d "$1"/build-tools/*/ | sort -V | tail -1); N=$(realpath "$2"); O=$(realpath "$3"); D=$(mktemp -d); cd "$D"
unzip -q "$N" assets/capacitor.config.json
node -e 'const fs=require("fs"),f="assets/capacitor.config.json",c=JSON.parse(fs.readFileSync(f,"utf8"));c.android={...c.android,useLegacyBridge:true};fs.writeFileSync(f,JSON.stringify(c))'
zip -q "$N" assets/capacitor.config.json
keytool -genkeypair -keystore k -storepass android -keypass android -alias k -keyalg RSA -keysize 2048 -validity 2 -dname CN=test >/dev/null 2>&1
for a in "$N" "$O"; do "$B/zipalign" -f -p 4 "$a" t.apk; "$B/apksigner" sign --ks k --ks-pass pass:android --in t.apk --out s.apk; mv s.apk "$a"; rm -f t.apk s.apk.idsig; done
echo "bridge83: $(unzip -p "$N" assets/capacitor.config.json | head -c 200)"; rm -r "$D"
