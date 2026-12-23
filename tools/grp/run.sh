#!/usr/bin/env bash
# تجربة firestore.rules و«ورد مشترك» على محاكي Firebase محلي (من غير أي اتصال بمشروع أوبة الحقيقي).
# محتاج Java 21 وPlaywright. أول مرة بينزّل firebase-tools والمحاكي في RT. الأجزاء بتشتغل مع بعض عشان تخلص بسرعة.
set -e
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../.." && pwd); export WWW="$R/www" RT=${RT:-/tmp/awbah-grp-rt}; export NODE_PATH="${NODE_PATH:-$(npm root -g)}:$R/node_modules"   # التجارب بتتنسخ بره الريبو، وعلى GitHub Playwright جوّاه
mkdir -p "$RT"; cp "$D"/*.mjs "$D/e2e.js" "$R/firestore.rules" "$RT/"; cd "$RT"
[ -d node_modules/firebase-tools ] || { [ -f package.json ] || npm init -y >/dev/null; npm i --silent @firebase/rules-unit-testing@3 firebase@10 firebase-tools@13; }
cfg(){ echo "{\"firestore\":{\"rules\":\"firestore.rules\"},\"emulators\":{\"firestore\":{\"port\":$1,\"host\":\"127.0.0.1\",\"websocketPort\":$2},\"auth\":{\"port\":$3,\"host\":\"127.0.0.1\"},\"hub\":{\"port\":$4},\"logging\":{\"port\":$5},\"ui\":{\"enabled\":false}}}" > "$6"; }
cfg 8089 9189 9099 4410 4510 a.json; cfg 8091 9191 9101 4411 4511 b.json
cat > parts.sh <<'P'
r=0; P=""; for m in core ident typing anonoff lost wipe many watch; do node e2e.js $m 8091 9101 > $m.log 2>&1 & P="$P $!"; done
for p in $P; do wait $p || r=1; done; exit $r
P
FS_PORT=8089 npx firebase emulators:exec --config a.json --project demo-awbah --only firestore "node rules-ward.mjs && node rules-users.mjs" > rules.log 2>&1 & A=$!
npx firebase emulators:exec --config b.json --project demo-awbah --only firestore,auth "bash parts.sh" > e2e.log 2>&1 & B=$!
r=0; wait $A || r=1; wait $B || r=1
grep -aE "✗ |ok [0-9]+ bad|CRASH|رسالة:" rules.log core.log ident.log typing.log anonoff.log lost.log wipe.log many.log watch.log || true
[ $r = 0 ] && echo "✓ كله تمام" || { for f in rules core ident typing anonoff lost wipe many watch e2e; do echo "== $f.log"; tail -n 12 $f.log | cut -c1-400; done; echo "✗ فيه مشكلة: شوف $RT/*.log"; exit 1; }
