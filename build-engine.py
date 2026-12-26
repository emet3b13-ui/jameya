#!/usr/bin/env python3
"""يستخرج محرك الأفعال من index.html ويحوله لوحدة ES يستوردها سيرفر Supabase.
المصدر واحد: نفس الكود بيشتغل في المتصفح وفي السيرفر.
"""
import re, sys, pathlib

src = pathlib.Path(__file__).with_name("index.html").read_text(encoding="utf-8")
start = src.index("/*@@ENGINE-START@@*/")
end = src.index("/*@@ENGINE-END@@*/")
block = src[start + len("/*@@ENGINE-START@@*/"):end]

DROP = {"toast", "openSheet", "closeSheet", "copyText", "fallbackCopy", "ic",
        "save", "saveOrWarn", "loadStore", "migrateV21", "storeKey"}

lines = block.split("\n")
out, i = [], 0
while i < len(lines):
    m = re.match(r"^function ([A-Za-z_$][\w$]*)\s*\(", lines[i])
    if m and m.group(1) in DROP:
        name = m.group(1)
        depth = lines[i].count("{") - lines[i].count("}")
        i += 1
        while i < len(lines) and depth > 0:
            depth += lines[i].count("{") - lines[i].count("}")
            i += 1
        out.append("/* %s: بتاعة الشاشة — متشالة من نسخة السيرفر */" % name)
        continue
    out.append(lines[i])
    i += 1

FOOT = r"""
/* ---- بيئة السيرفر: بدائل للدوال اللي بتلمس الشاشة أو الجهاز ---- */
function save(){ return true; }
function saveOrWarn(){ return true; }
function toast(){}
function openSheet(){}
function closeSheet(){}
function copyText(){}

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
  redactForRole: redactForRole,
  ENGINE_FEATURE: ENGINE_FEATURE,
  APP: APP,
  VIS_DEFAULT: VIS_DEFAULT,
  PERM_DEFAULT: PERM_DEFAULT,
  PERM_ROWS: PERM_ROWS,
  VIS_ROWS: VIS_ROWS
};
"""

out_path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/workspace/jameya-build/engine.mjs")
out_path.write_text("\n".join(out) + FOOT, encoding="utf-8")
print("wrote", out_path, len(out), "lines")
