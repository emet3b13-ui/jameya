# خطوات النشر — جمعية تك v23 (سيرفر)

الحالة: الكود كامل ومُختبَر على سيرفر وهمي. الباقي محتاج **مشروع سوبابيز**.
حساب e.met3b13@gmail.com عليه مشروعين شغالين (Consigment Report + Bekam)،
والخطة المجانية بتسمح بمشروعين للمالك على كل المؤسسات، فسوبابيز بترفض مشروع تالت.
لازم قرار: Pro 25$/شهر، أو حساب سوبابيز جديد، أو هوستنج تاني.

## 1) المشروع
بعد إنشاء المشروع: `PROJECT_REF` و`ANON_KEY` من Project Settings → API،
و`SERVICE_ROLE_KEY` (سر — بيتحط في أسرار الدالة بس).

**Authentication → Providers → Email:** اقفل «Confirm email» (مفيش SMTP،
والتأكيد هيوقف التسجيل). الباسورد ٦ حروف على الأقل.

## 2) قاعدة البيانات
نفّذ `schema.sql` كامل في SQL Editor. بيعمل الجداول + RLS + منع الكتابة من المتصفح.

## 3) الدالة
```
export SUPABASE_ACCESS_TOKEN=<PAT من Account → Access Tokens>
npx supabase functions deploy api --project-ref $PROJECT_REF --no-verify-jwt
```
الدالة بتقرأ `SUPABASE_URL` و`SUPABASE_ANON_KEY` و`SUPABASE_SERVICE_ROLE_KEY`
من بيئة المشروع (موجودة تلقائيًا).

**مهم:** أي تعديل في `index.html` لازم يتبعه `python3 build-engine.py`
وبعدها نسخ `engine.mjs` لـ `supabase/functions/api/` وإعادة النشر.

## 4) إعدادات المتصفح
في `index.html` بدّل السطر:
```
var SUPA = { url: "", anon: "" };
```
بـ `url` المشروع و`anon` key. الـ anon key عام ومش سر.

## 5) الرفع
الريبو محتاج مفتاح deploy جديد (Add deploy key → Read/write) من المتصفح،
وبعدها: `git push` للفرع `v23-server` ثم دمج على `main`.

## 6) التأكيد على اللايف
- `sw.js` فيه `jameya-v23`.
- اعمل حساب، اعمل جمعية، خد لينك الدعوة، افتحه في متصفح تاني (أو موبايل)،
  انضم، ووافق من شاشة الأعضاء، وشوف الجمعية ظهرت على الحساب التاني.

## الفاضل بعد كده
- **صور الإيصالات مش بتتزامن** (بتفضل على جهاز اللي سجلها). محتاجة bucket تخزين
  وروابط موقعة لو عايزها تبان للأمين.
- الدعوة بكود الجمعية (`#/join`) لسه محلية للتجربة؛ في وضع السيرفر الدعوة باللينك.
- مفيش Realtime: في مزامنة كل 45 ثانية + عند الرجوع للتطبيق.
