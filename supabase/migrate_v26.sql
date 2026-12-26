-- ============================================================================
-- جمعية تك — v26: bucket خاص لإيصالات الدفع
-- مفيش أي storage policy: المتصفح مالوش أي وصول مباشر، والدالة بس (service role)
-- هي اللي بترفع وتقرأ. اللينكات بتتولد موقّعة لمدة ١٠ دقايق.
-- مفيش أي تعديل على صور أو buckets موجودة.
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 524288, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
