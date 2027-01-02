#!/usr/bin/env bash
# مراجعة ملفي أي بناء قبل ما يتبعتوا لإسلام (ما بيبنيش ولا بيرفع حاجة):
#   gh run download <رقم التشغيل> -R islam8561/awbah-app -n awbah -D new ; gh release download build-193 -R islam8561/awbah-app -p awbah.apk -D old
#   ANDROID_HOME=<مكان الـSDK> bash tools/verify-build.sh new <رقم البناء> <الكوميت> old/awbah.apk
# لازم كله ✓. بعدها البصمة وحجم الملفين يتكتبوا في docs/handoff/builds.md، وبصمة الـAPK في tools/device/target.txt.
set -u
D=$1; N=$2; C=$3; OLD=$4; R=$(cd "$(dirname "$0")/.." && pwd); BT=$(ls -d "${ANDROID_HOME:?}"/build-tools/*/ | tail -1); W=$(mktemp -d); trap 'rm -r "$W"' EXIT; bad=0
A=$(find "$D" -name awbah.apk | head -1); E=$(find "$D" -name awbah.aab | head -1)
ok(){ if [ "$1" = 0 ]; then echo "✓ $2"; else echo "✗ $2"; bad=1; fi; }
perm(){ "$BT/aapt2" dump badging "$1" | grep '^uses-permission' | sort; }
apkc(){ "$BT/apksigner" verify --print-certs "$1" 2>/dev/null | grep -i 'SHA-1' | head -1 | sed 's/.*: //' | tr -d ': ' | tr A-F a-f; }
git -C "$R" show "$C:www/index.html" > "$W/page.html"; git -C "$R" ls-tree -r --name-only "$C" www | sed 's#^www/##' | sort > "$W/files"
wc -c "$A" "$E" | head -2; sha256sum "$A" "$E"
"$BT/aapt2" dump badging "$A" | grep -E '^package|targetSdk' | cut -c1-160
"$BT/aapt2" dump badging "$A" | grep -q "versionCode='$N'"; ok $? "رقم البناء $N"
grep -q "const WN={v:$N," "$W/page.html"; ok $? "«ما الجديد» على نفس الرقم (WN.v)"
unzip -p "$A" assets/public/index.html | cmp -s - "$W/page.html"; ok $? "صفحة الـAPK = صفحة الكوميت"
unzip -p "$E" base/assets/public/index.html | cmp -s - "$W/page.html"; ok $? "صفحة الـAAB = صفحة الكوميت"
unzip -Z1 "$A" | grep '^assets/public/.' | sed 's#^assets/public/##' | grep -v '/$' | sort > "$W/in"; [ -z "$(comm -23 "$W/files" "$W/in")" ]; ok $? "كل ملفات www جوّه الـAPK"
diff <(perm "$A") <(perm "$OLD") > "$W/perm"; ok $? "نفس أذونات النسخة القديمة"; cat "$W/perm"
k=$(apkc "$A"); [ -n "$k" ] && [ "$k" = "$(apkc "$OLD")" ]; ok $? "الـAPK بنفس مفتاح التوقيع"
e=$(keytool -printcert -jarfile "$E" 2>/dev/null | grep -m1 'SHA1:' | sed 's/.*SHA1: *//' | tr -d ': ' | tr A-F a-f); [ -n "$e" ] && [ "$e" = "$k" ]; ok $? "والـAAB كمان"
abi=$(unzip -Z1 "$E" | grep '^base/lib/' | cut -d/ -f3 | sort -u | tr '\n' ' '); [ "$abi" = 'arm64-v8a armeabi-v7a x86 x86_64 ' ]; ok $? "الأربع معالجات: $abi"
exit $bad
