#!/usr/bin/env bash
# تجارب المزامنة بين جهازين وأكتر على محاكي Firebase محلي (من غير أي اتصال بمشروع أوبة الحقيقي): الحذف، وحذف الحساب، والكتابة المرفوضة، والمكتبة، وحسابين على هاتف واحد.
# محتاج Java 21 وPlaywright. أول مرة بينزّل firebase-tools والمحاكي في RT (نفس فولدر tools/grp). الإصدار الرسمي القديم بيدخل في التجربة لو الكوميت OLD_REF موجود في الريبو.
set -e
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../.." && pwd); export RT=${RT:-/tmp/awbah-grp-rt} FS_PORT=8093 AU_PORT=9103; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
OLD_REF=${OLD_REF:-0d7d9b7}; mkdir -p "$RT"; cp "$R/firestore.rules" "$RT/"; cd "$RT"
[ -d node_modules/firebase-tools ] || { [ -f package.json ] || npm init -y >/dev/null; npm i --silent @firebase/rules-unit-testing@3 firebase@10 firebase-tools@13; }
if git -C "$R" cat-file -e "$OLD_REF^{commit}" 2>/dev/null; then export OLD="$RT/old-$OLD_REF/www"; [ -d "$OLD" ] || { mkdir -p "$RT/old-$OLD_REF"; git -C "$R" archive "$OLD_REF" www | tar x -C "$RT/old-$OLD_REF"; }; fi
echo '{"firestore":{"rules":"firestore.rules"},"emulators":{"firestore":{"port":8093,"host":"127.0.0.1","websocketPort":9193},"auth":{"port":9103,"host":"127.0.0.1"},"hub":{"port":4413},"logging":{"port":4513},"ui":{"enabled":false}}}' > s.json
cat > sparts.sh <<P
r=0; P=""; for m in delete wipe cut reject library accounts switch; do node "$D/\$m.js" > s-\$m.log 2>&1 & P="\$P \$!"; done
for p in \$P; do wait \$p || r=1; done
node "$D/store.js" > s-store.log 2>&1 || r=1   # لوحده بعدهم: التجارب التانية مواعيدها ثابتة وبتتأثر بالزحمة
exit \$r
P
r=0; npx firebase emulators:exec --config s.json --project demo-awbah --only firestore,auth "bash sparts.sh" > sync.log 2>&1 || r=1
for m in delete wipe cut reject library accounts switch store; do echo "$m: $(tail -n1 s-$m.log)"; grep -a "✗" s-$m.log | cut -c1-600 || true; done
[ $r = 0 ] && echo "✓ كله تمام" || { grep -hE "^(WARNING|SEVERE)" firestore-debug.log | cut -c1-200 | sort | uniq -c | sort -rn | head -n 12; tail -n 8 sync.log | cut -c1-300; echo "✗ فيه مشكلة: شوف $RT/s-*.log و$RT/sync.log"; exit 1; }
