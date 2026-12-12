#!/usr/bin/env bash
# خريطة سريعة لـ www/index.html بدل قراية الملف كله (بيوفّر وقت واستهلاك).
#   tools/map.sh            → كل الشاشات (id="v-…") وأرقام سطورها
#   tools/map.sh كلمة       → كل دالة/متغير اسمه فيه الكلمة، مع رقم السطر
#   tools/map.sh -f اسم     → سطر تعريف دالة بالاسم بالظبط وأول ٣٠٠ حرف منها
F="$(dirname "$0")/../www/index.html"
if [ -z "$1" ]; then grep -no 'id="v-[a-z]*"' "$F"; exit; fi
if [ "$1" = "-f" ]; then grep -nE "(function $2\(|const $2=|let $2=)" "$F" | cut -c1-300; exit; fi
grep -noE "(function [A-Za-z0-9_]*$1[A-Za-z0-9_]*\(|(const|let|var) [A-Za-z0-9_]*$1[A-Za-z0-9_]*=)" "$F"
