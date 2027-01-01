#!/usr/bin/env bash
# تجربة تعديلات الفرع على ملف موقّع موجود من غير بناء:   [BRIDGE83=1] patch.sh <sdk> new.apk old.apk
#   ملفات www اللي اتغيّرت عن اللي جوّه الملف بتدخل مكانها، وBRIDGE83=1 بيفتح useLegacyBridge (اللي MainActivity.safeReplies بيعمله في البناء الجاي).
# الملفين بيتوقّعوا بمفتاح مؤقت (القديم كمان، عشان التحديث فوقه يتقبل). للهاتف الوهمي بس وما بتتنشرش. الكود الأصلي نفسه بيفضل بتاع الملف.
set -euo pipefail
W=$(realpath "$(dirname "$0")/../../www"); B=$(ls -d "$1"/build-tools/*/ | sort -V | tail -1); N=$(realpath "$2"); O=$(realpath "$3"); D=$(mktemp -d); cd "$D"
unzip -q "$N" 'assets/public/*' assets/capacitor.config.json
# الأصوات والخطوط ما بتتلمسش: متخزّنة من غير ضغط، وzip كان هيضغطها
(cd "$W" && find . -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.json' \) | sed 's#^\./##') | while read -r f; do cmp -s "$W/$f" "assets/public/$f" || { mkdir -p "assets/public/$(dirname "$f")"; cp "$W/$f" "assets/public/$f"; echo "assets/public/$f"; } done > changed
if [ -n "${BRIDGE83:-}" ]; then node -e 'const fs=require("fs"),f="assets/capacitor.config.json",c=JSON.parse(fs.readFileSync(f,"utf8"));c.android={...c.android,useLegacyBridge:true};fs.writeFileSync(f,JSON.stringify(c))'; echo assets/capacitor.config.json >> changed; fi
echo "اتغيّر جوّه الملف: $(tr '\n' ' ' < changed)"; [ -s changed ] && zip -q "$N" -@ < changed
keytool -genkeypair -keystore k -storepass android -keypass android -alias k -keyalg RSA -keysize 2048 -validity 2 -dname CN=test >/dev/null 2>&1
for a in "$N" "$O"; do "$B/zipalign" -f -p 4 "$a" t.apk; "$B/apksigner" sign --ks k --ks-pass pass:android --in t.apk --out s.apk; mv s.apk "$a"; rm -f t.apk s.apk.idsig; done
rm -r "$D"
