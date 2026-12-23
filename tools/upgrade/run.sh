#!/usr/bin/env bash
# (بعد ١٨٢) التحديث من نسخة قديمة من غير ما بيانات تضيع: مستخدم بيستخدم النسخة القديمة بأزرارها، وبعدها نفس بيانات الهاتف بتتفتح بالنسخة الحالية.
# bash tools/upgrade/run.sh [الكوميت القديم، الافتراضي ١٦٨]      مرة بالمذكر ومرة بالمؤنث، مع بعض (حوالي دقيقة)
set -e; D=$(cd "$(dirname "$0")" && pwd); C=${1:-0d7d9b7}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export NODE_PATH=${NODE_PATH:-$(npm root -g)} TMAX=${TMAX:-120}; git -C "$D/../.." archive "$C:www" | (mkdir "$T/www" && tar -x -C "$T/www"); export OLD="$T/www" OUT="$T"
node "$D/upgrade.js" > "$T/m" 2>&1 & A=$!; node "$D/upgrade.js" f > "$T/f" 2>&1 & B=$!; r=0; wait $A || r=1; wait $B || r=1
for x in m f; do echo "— ${x/m/مذكر}" | sed 's/^— f$/— مؤنث/'; grep -E "^✗|^==|^  ·" "$T/$x"; done; exit $r
