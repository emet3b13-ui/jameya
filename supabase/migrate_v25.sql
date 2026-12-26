-- ============================================================================
-- جمعية تك — ترقية v25 (بدون أي مسح لبيانات)
-- 1) الأعضاء مابيقرأوش مستند الجمعية (doc) مباشرة من المتصفح — كل حاجة بتمر
--    على دالة السيرفر اللي بتحجب الأرقام والعناوين حسب إعدادات الأمين.
-- 2) نفس الشيء لطلبات الانضمام والدعوات.
-- البيانات نفسها مابتتلمسش: مفيش update ولا delete هنا.
-- ============================================================================

-- الجمعية: قراءة مباشرة للمالك بس (هو الأمين اللي بيشوف كل حاجة)
drop policy if exists circles_read on public.circles;
create policy circles_read on public.circles for select using (owner_id = auth.uid());

-- العضوية: كل واحد بيشوف صفه هو بس
drop policy if exists members_read on public.circle_members;
create policy members_read on public.circle_members for select using (user_id = auth.uid());

-- الدعوات: مفيش قراءة مباشرة (الدالة هي اللي بتقرأها)
drop policy if exists invites_read on public.invites;

-- طلبات الانضمام: صاحب الطلب بس
drop policy if exists join_read on public.join_requests;
create policy join_read on public.join_requests for select using (user_id = auth.uid());
