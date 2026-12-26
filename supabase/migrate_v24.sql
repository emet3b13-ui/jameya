-- ============================================================================
-- v24: إدارة التطبيق من فوق (أدمن التطبيق + خصائص + سقف صلاحيات الأدوار)
-- الجدولين دول السيرفر بس اللي بيقراهم؛ المتصفح مالوش أي صلاحية عليهم.
-- ============================================================================

create table if not exists public.app_settings (
  id int primary key default 1,
  admin_email text not null default '',
  features jsonb not null default '{}'::jsonb,
  role_perms jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint app_settings_single_row check (id = 1)
);

insert into public.app_settings (id, admin_email, features, role_perms)
values (
  1,
  'e.met3b13@gmail.com',
  '{"create_circle":true,"draw":true,"reminders":true,"exit_requests":true,"statements":true,"agreement":true,"whatsapp":true,"invite":true}'::jsonb,
  '{"member":{"confirm":false,"members":false,"order":false,"visibility":false,"close":false,"appoint":false},
    "admin":{"confirm":true,"members":true,"order":false,"visibility":false,"close":false,"appoint":false}}'::jsonb
)
on conflict (id) do nothing;

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  granted_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;
alter table public.app_admins enable row level security;

-- مفيش أي policy: anon و authenticated مالهمش وصول خالص، السيرفر بس.
revoke all on public.app_settings from anon, authenticated;
revoke all on public.app_admins from anon, authenticated;
grant all on public.app_settings to service_role;
grant all on public.app_admins to service_role;
