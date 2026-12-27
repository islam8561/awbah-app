#!/usr/bin/env bash
# (بعد ١٨٢) تجارب كود Java الحقيقي على محاكي Robolectric (من غير موبايل): المنبّهات والأذان والإقامة والأذكار والودجت والمكالمات.
# مش بديل عن الموبايل: صوت حقيقي وقفل الشاشة وتوفير البطارية ما بيتجرّبوش هنا.
#   ANDROID_HOME=/path/sdk bash tools/native/run.sh [AudioTest ExitTest …]     من غير أسماء = كله (حوالي دقيقتين)
#   W     فولدر مشروع أندرويد المؤقت (أول مرة بيتعمل، وبعدها بيتحدّث بس)
#   JARS  اختياري: فولدر فيه android-all-instrumented-*.jar لو مفيش نت
#   REF   اختياري: كوميت قديم، عشان نتأكد إن التجربة بتمسك الغلطة
set -e
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../.." && pwd); W=${W:-/tmp/awbah-native}; : "${ANDROID_HOME:?محتاج ANDROID_HOME}"; export ANDROID_SDK_ROOT=$ANDROID_HOME NODE_PATH=${NODE_PATH:-$(npm root -g)} RUNNER_TEMP=$W/tmp
A=$W/p/android/app; mkdir -p "$W/data" "$W/out" "$RUNNER_TEMP"
if [ ! -f "$W/ready" ]; then
  mkdir -p "$W/p"; cd "$R"; git ls-files -z | xargs -0 cp --parents -t "$W/p"; [ -d node_modules ] && cp -r node_modules "$W/p/" || (cd "$W/p" && npm install --no-audit --no-fund); cd "$W/p"; npx cap add android
  python3 - <<'P'
import yaml,os
o='set -e\n'
for s in yaml.safe_load(open('.github/workflows/build-apk.yml',encoding='utf8'))['jobs']['build']['steps']:
    if s.get('name','').startswith(('Native code','Configure Android')): o+=s['run'].replace('${{ github.run_number }}','999')+'\n'
open(os.environ['RUNNER_TEMP']+'/steps.sh','w',encoding='utf8').write(o)
P
  bash "$RUNNER_TEMP/steps.sh"; npx cap sync android; chmod +x android/gradlew
  J=${JARS:+"systemProperty 'robolectric.offline','true'; systemProperty 'robolectric.dependency.dir','$JARS'"}; J=${J:-"systemProperty 'robolectric.dependency.repo.url','https://maven-central.storage-download.googleapis.com/maven2'"}
  cat >> android/app/build.gradle <<G

android.testOptions.unitTests { includeAndroidResources = true
  all { maxHeapSize '3g'; maxParallelForks 3; $J
    systemProperty 'sim.data','$W/data'; systemProperty 'sim.out','$W/out'; outputs.upToDateWhen { false }
    testLogging { events 'passed','failed','standardOut'; exceptionFormat 'full'; showStandardStreams true } } }
dependencies { testImplementation 'org.robolectric:robolectric:4.16'; testImplementation 'androidx.test:core:1.6.1'; testImplementation 'org.apache.cordova:framework:14.0.1'; testImplementation 'com.microsoft.onnxruntime:onnxruntime:1.24.3' }
G
  rm -rf "$A/src/test/java/com/getcapacitor" "$A/src/androidTest"; mkdir -p "$W/old" "$A/src/test/java/com/awbah/app"; git -C "$R" archive 0d7d9b7:www | tar -x -C "$W/old"; touch "$W/ready"; fi
OLD=$W/old DATA=$W/data node "$D/data.js" > "$W/data.log" 2>&1 || { cat "$W/data.log"; exit 1; }
J=$A/src/main/java/com/awbah/app; cp -r "$R/native/android/res/." "$A/src/main/res/"; rm -f "$A/src/main/res/drawable-v24/ic_launcher_foreground.xml"; cp "$R"/native/android/java/com/awbah/app/*.java "$J/"; [ -z "$REF" ] || for f in "$J"/*.java; do git -C "$R" show "$REF:native/android/java/com/awbah/app/$(basename "$f")" > "$f.x" 2>/dev/null && mv "$f.x" "$f" || rm -f "$f.x"; done
(cd "$W/p" && cp "$R/native/addperm.js" native/ && node native/addperm.js >/dev/null)
cp "$D"/test/*.java "$A/src/test/java/com/awbah/app/"; cp "$R/www/index.html" "$A/src/main/assets/public/index.html"
cd "$W/p/android"; T=(); for t in "$@"; do T+=(--tests "*$t*"); done; r=0
./gradlew --init-script "$D/init.gradle" :app:testDebugUnitTest "${T[@]}" --console=plain > "$W/run.log" 2>&1 || r=1
grep -E "^ *(✓|✗|ناقص|مكرر|زيادة|نزل والتطبيق مفتوح|في وقت غلط)|AssertionError|Exception at |at com.awbah.app.*Test.*java:|PASSED|FAILED|error:|^BUILD" "$W/run.log" | cut -c1-300; exit $r
