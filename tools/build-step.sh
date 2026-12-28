#!/usr/bin/env bash
# خطوة البناء والتوقيع اللي في .github/workflows/build-apk.yml، بالحرف، بس بـgradlew مزيّف ومفتاح تجربة: من غير مفتاح، أو بمفتاح غلط، أو من غير AAB لازم تفشل وما تطلّعش أي ملف.
# التشغيل: bash tools/build-step.sh (ثواني، محتاج keytool وpython3 مع yaml)
set -u; R=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; bad=0
python3 - "$R/.github/workflows/build-apk.yml" "$T" <<'P' || exit 1
import sys,yaml
y=yaml.safe_load(open(sys.argv[1],encoding='utf8'));j=y['jobs']['build'];S=j['steps']
b=next(s for s in S if s.get('name','').startswith('Build (signed'))
open(sys.argv[2]+'/step.sh','w',encoding='utf8').write(b['run']);open(sys.argv[2]+'/sha','w').write(b['env']['SIGN_SHA1'])
u=next(s for s in S if 'upload-artifact' in s.get('uses',''));r=next(s for s in S if 'gh-release' in s.get('uses',''))
sec=[s.get('name') or s.get('uses') for s in S if 'secrets.' in str(s)]
E=[(u['with']['if-no-files-found']=='error','ملف ناقص = فشل الرفع'),(r['with']['fail_on_unmatched_files'] is True and r['if']=="github.ref == 'refs/heads/main'",'والإصدار ما بيتنشرش ناقص، وعلى main بس'),
   ('secrets.' not in str(j.get('env',''))and sec==[b['name']],'أسرار التوقيع لخطوة البناء بس'),(S[0]['with']['persist-credentials'] is False,'مفتاح الريبو ما بيتسابش على القرص')]
for ok,t in E:print('✓' if ok else '✗',t)
sys.exit(0 if all(e[0] for e in E) else 1)
P
# رقم الإصدار: على main الرقم الظاهر بس، وعلى test/** معاه رقم التجربة، والرقم الداخلي = رقم التشغيل
python3 - "$R/.github/workflows/build-apk.yml" "$T" <<'P' || exit 1
import sys,yaml
j=yaml.safe_load(open(sys.argv[1],encoding='utf8'))['jobs']['build'];r=next(s['run'] for s in j['steps'] if 'VN="$APP_VERSION"' in str(s.get('run')));L=r.split('\n');i=next(k for k,x in enumerate(L) if x.startswith('VN='))
open(sys.argv[2]+'/ver.sh','w',encoding='utf8').write('\n'.join(L[i:i+3]));open(sys.argv[2]+'/av','w').write(j['env']['APP_VERSION'])
P
AV=$(cat "$T/av"); for x in "refs/heads/main $AV" "refs/heads/test/r8 $AV-500"; do set -- $x; mkdir -p "$T/g"; printf '        versionCode 1\n        versionName "1.0"\n' > "$T/g/build.gradle"
  (A="$T/g" APP_VERSION="$AV" GITHUB_REF=$1 GITHUB_RUN_NUMBER=500 bash -e "$T/ver.sh") && [ "$(tr -d ' ' < "$T/g/build.gradle" | paste -sd,)" = "versionCode500,versionName\"$2\"" ] && echo "✓ رقم الإصدار على ${1#refs/heads/}: $2 (الداخلي ٥٠٠)" || { echo "✗ رقم الإصدار على $1"; cat "$T/g/build.gradle"; bad=1; }; done
key(){ keytool -genkeypair -keystore "$T/$1.jks" -storepass "$2" -keypass "$2" -alias "${3:-awbah}" -keyalg RSA -keysize 2048 -dname CN=T -validity 9 >/dev/null 2>&1; }
key good pass123 & key other pass123 & key alias pass123 x & wait
for k in good other alias; do [ -s "$T/$k.jks" ] || { echo "✗ مفتاح التجربة $k ما اتعملش"; exit 1; }; done
SHA=$(keytool -list -v -keystore "$T/good.jks" -storepass pass123 -alias awbah 2>/dev/null | grep -o 'SHA1: .*' | cut -c7-)
# الحالة: الاسم، المفتاح، كلمة السر، البصمة المتوقعة، اللي gradlew بيطلّعه، المطلوب (ok أو الكلام اللي لازم يبان في الفشل)
t(){ local n=$1 D="$T/$RANDOM$RANDOM"; mkdir -p "$D/rt" "$D/android"; cat > "$D/android/gradlew" <<G
#!/bin/bash
echo "\$@" > ../args; for x in $5; do case \$x in apk) d=app/build/outputs/apk/release;; aab) d=app/build/outputs/bundle/release;; bad) echo BUILD FAILED; exit 1;; esac; mkdir -p \$d; echo x > \$d/app-release.\$x; done
G
  (cd "$D/android" && RUNNER_TEMP="$D/rt" KEYSTORE_B64=$([ -n "$2" ] && base64 "$T/$2.jks") KEYSTORE_PASSWORD="$3" SIGN_SHA1="$4" bash -e "$T/step.sh" > "$D/log" 2>&1); local r=$? f=no; [ -s "$D/awbah.apk" ] && [ -s "$D/awbah.aab" ] && f=yes
  if [ "$6" = ok ]; then [ $r = 0 ] && [ $f = yes ] && [ ! -e "$D/rt/awbah.jks" ]; else [ $r != 0 ] && [ $f = no ] && grep -q "$6" "$D/log"; fi && echo "✓ $n" || { echo "✗ $n (خروج $r، ملفات $f)"; tail -3 "$D/log"; bad=1; }; grep -q assembleDebug "$D/args" 2>/dev/null && { echo "✗ $n: بنى debug"; bad=1; }; }
t 'من غير مفتاح: فشل' '' '' "$SHA" 'apk aab' 'مش موجود'
t 'المفتاح من غير كلمة السر: فشل' good '' "$SHA" 'apk aab' 'مش موجود'
t 'كلمة السر غلط: فشل' good nope123 "$SHA" 'apk aab' 'secret is wrong'
t 'مفتاح تاني بنفس الاسم: فشل' other pass123 "$SHA" 'apk aab' 'مش مفتاح أوبة'
t 'مفتاح من غير awbah: فشل' alias pass123 "$SHA" 'apk aab' 'secret is wrong'
t 'البناء وقع: فشل' good pass123 "$SHA" 'apk aab bad' 'BUILD FAILED'
t 'من غير AAB: فشل' good pass123 "$SHA" 'apk' 'cannot stat'
t 'كله تمام: الملفين طلعوا والمفتاح اتمسح' good pass123 "$SHA" 'apk aab' ok
grep -q '21:09:ED:C4' "$T/sha" && echo '✓ البصمة المكتوبة هي بصمة أوبة' || { echo '✗ البصمة اتغيّرت'; bad=1; }
exit $bad
