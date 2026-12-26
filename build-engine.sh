#!/bin/bash
# يستخرج محرك الأفعال من index.html ويحوله لوحدة ES يستوردها سيرفر Supabase.
# المصدر واحد: نفس الكود بيشتغل في المتصفح وفي السيرفر.
set -e
cd "$(dirname "$0")"
OUT=${1:-/workspace/jameya-build/engine.mjs}
awk '/\/\*@@ENGINE-START@@\*\//{f=1;next} /\/\*@@ENGINE-END@@\*\//{f=0} f' index.html > "$OUT.tmp"
cat >> "$OUT.tmp" <<'FOOT'

/* ---- بيئة السيرفر: بدائل للدوال اللي بتلمس الشاشة أو الجهاز ---- */
function save(){ return true; }
function saveOrWarn(){ return true; }
function toast(){}
function openSheet(){}
function closeSheet(){}
function copyText(){}
function fallbackCopy(){}
function loadStore(){}
function migrateV21(){}
function storeKey(){ return "server"; }

export const ENGINE = {
  get S(){ return S; },
  setState(s){ S = s; },
  emptyState: emptyState,
  makeCircle: makeCircle,
  newCircleDoc: newCircleDoc,
  migrateCircle: migrateCircle,
  migrate: migrate,
  apply: engineApply,
  permsOf: permsOf,
  activeMembers: activeMembers,
  memberById: memberById,
  agreementTerms: agreementTerms,
  APP: APP,
  VIS_DEFAULT: VIS_DEFAULT,
  PERM_DEFAULT: PERM_DEFAULT,
  PERM_ROWS: PERM_ROWS,
  VIS_ROWS: VIS_ROWS
};
FOOT
mv "$OUT.tmp" "$OUT"
wc -l "$OUT"
