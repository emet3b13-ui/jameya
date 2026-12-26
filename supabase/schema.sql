-- ============================================================================
-- جمعية تك — قاعدة البيانات
-- المستند الكامل للجمعية بيتحفظ في circles.doc (jsonb). القراءة بتمر على RLS
-- فالعضو بيشوف الجمعيات اللي هو عضو فيها بس. الكتابة ممنوعة تمامًا من المتصفح:
-- كل تغيير بيمر على دالة السيرفر اللي بتتأكد من دور اللي بيعمل الحركة الأول.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------- البروفايل ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  instapay text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- الجمعيات ----------
create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '',
  installment numeric not null default 0,
  due_day int not null default 25,
  status text not null default 'draft',
  invite_code text not null unique,
  version int not null default 1,
  doc jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.circle_members (
  circle_id uuid not null references public.circles(id) on delete cascade,
  member_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (circle_id, member_id)
);
create index if not exists circle_members_user_idx on public.circle_members(user_id);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  token text not null unique,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  revoked boolean not null default false,
  uses int not null default 0
);
create index if not exists invites_circle_idx on public.invites(circle_id);

create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  instapay text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists join_requests_circle_idx on public.join_requests(circle_id, status);

-- منع تكرار نفس الحركة لو المتصفح بعتها مرتين
create table if not exists public.ops (
  circle_id uuid not null references public.circles(id) on delete cascade,
  op_id text not null,
  actor uuid,
  created_at timestamptz not null default now(),
  primary key (circle_id, op_id)
);

-- ---------- دوال مساعدة ----------
create or replace function public.is_circle_member(p_circle uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.circle_members m
    where m.circle_id = p_circle and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_circle_owner(p_circle uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.circles c where c.id = p_circle and c.owner_id = auth.uid());
$$;

-- ---------- RLS ----------
alter table public.profiles      enable row level security;
alter table public.circles       enable row level security;
alter table public.circle_members enable row level security;
alter table public.invites       enable row level security;
alter table public.join_requests enable row level security;
alter table public.ops           enable row level security;

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select using (id = auth.uid());
drop policy if exists profiles_self_write on public.profiles;
create policy profiles_self_write on public.profiles for insert with check (id = auth.uid());
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists circles_read on public.circles;
create policy circles_read on public.circles for select using (owner_id = auth.uid() or public.is_circle_member(id));

drop policy if exists members_read on public.circle_members;
create policy members_read on public.circle_members for select using (user_id = auth.uid() or public.is_circle_member(circle_id));

drop policy if exists invites_read on public.invites;
create policy invites_read on public.invites for select using (public.is_circle_member(circle_id));

drop policy if exists join_read on public.join_requests;
create policy join_read on public.join_requests for select using (user_id = auth.uid() or public.is_circle_member(circle_id));

-- مفيش سياسات كتابة: المتصفح مابيكتبش في الجداول دي خالص.
revoke insert, update, delete on public.circles from anon, authenticated;
revoke insert, update, delete on public.circle_members from anon, authenticated;
revoke insert, update, delete on public.invites from anon, authenticated;
revoke insert, update, delete on public.join_requests from anon, authenticated;
revoke insert, update, delete on public.ops from anon, authenticated;
revoke all on public.ops from anon, authenticated;

-- ---------- الصلاحيات ----------
-- الجداول بتتعمل من الـ API، فلازم ندّي الأدوار صلاحياتها صريح.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select, insert, update on public.profiles to authenticated;
grant select on public.circles to authenticated;
grant select on public.circle_members to authenticated;
grant select on public.invites to authenticated;
grant select on public.join_requests to authenticated;
alter default privileges in schema public grant all on tables to service_role;
