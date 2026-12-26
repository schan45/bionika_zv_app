-- Bionika Záróvizsga: invite-only members, per-user progress, private Storage and login limiter.
-- Run once in a dedicated Supabase project (SQL Editor), or use supabase db push.
begin;

create table if not exists public.study_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_][a-z0-9_.-]{2,31}$'),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.study_members enable row level security;
revoke all on table public.study_members from public, anon, authenticated;
grant select on table public.study_members to authenticated;
grant select,insert,update,delete on table public.study_members to service_role;
drop policy if exists "study_member_self" on public.study_members;
create policy "study_member_self"
on public.study_members for select to authenticated
using (user_id = (select auth.uid()) and enabled = true);
-- No browser role can create, edit, approve or list other members.

create table if not exists public.study_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id text not null check (topic_id ~ '^[ek](10|[1-9])$'),
  status smallint not null default 0 check (status between 0 and 2),
  best smallint check (best is null or best between 0 and 5),
  attempts integer not null default 0 check (attempts >= 0),
  review integer[] not null default '{}'::integer[]
    check (cardinality(review) <= 5 and review <@ array[0,1,2,3,4]),
  updated_at timestamptz not null default now(),
  primary key(user_id,topic_id)
);
alter table public.study_progress enable row level security;
revoke all on table public.study_progress from public, anon, authenticated;
grant select,insert,update on table public.study_progress to authenticated;
grant select,insert,update,delete on table public.study_progress to service_role;

drop policy if exists "study_progress_read" on public.study_progress;
create policy "study_progress_read" on public.study_progress for select to authenticated
using (
  user_id=(select auth.uid()) and exists (
    select 1 from public.study_members m where m.user_id=(select auth.uid()) and m.enabled
  )
);
drop policy if exists "study_progress_insert" on public.study_progress;
create policy "study_progress_insert" on public.study_progress for insert to authenticated
with check (
  user_id=(select auth.uid()) and exists (
    select 1 from public.study_members m where m.user_id=(select auth.uid()) and m.enabled
  )
);
drop policy if exists "study_progress_update" on public.study_progress;
create policy "study_progress_update" on public.study_progress for update to authenticated
using (
  user_id=(select auth.uid()) and exists (
    select 1 from public.study_members m where m.user_id=(select auth.uid()) and m.enabled
  )
)
with check (
  user_id=(select auth.uid()) and exists (
    select 1 from public.study_members m where m.user_id=(select auth.uid()) and m.enabled
  )
);

create or replace function public.study_progress_timestamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
drop trigger if exists study_progress_timestamp_trigger on public.study_progress;
create trigger study_progress_timestamp_trigger
before update on public.study_progress
for each row execute function public.study_progress_timestamp();

-- Private bucket: even a directly guessed object URL must have an approved user's JWT.
insert into storage.buckets(id,name,public)
values ('study-materials','study-materials',false)
on conflict(id) do nothing;
-- Fail instead of publishing to a pre-existing, incorrectly configured public bucket.
do $$
begin
  if exists(select 1 from storage.buckets where id='study-materials' and public=true) then
    raise exception 'study-materials is PUBLIC. Change it to PRIVATE in Storage settings before proceeding.';
  end if;
end;
$$;
drop policy if exists "study_materials_approved_read" on storage.objects;
create policy "study_materials_approved_read" on storage.objects for select to authenticated
using (
  bucket_id = 'study-materials' and exists (
    select 1 from public.study_members m
    where m.user_id=(select auth.uid()) and m.enabled
  )
);
-- Intentionally no INSERT, UPDATE, DELETE policy for clients on this bucket.
-- Be careful with existing broad storage policies: for this app use a fresh Supabase project.

-- Username login rate-limit state; no anon/authenticated read or mutation.
create table if not exists public.study_login_limits (
  rate_key text primary key,
  window_start timestamptz not null,
  hits integer not null check(hits>0)
);
alter table public.study_login_limits enable row level security;
revoke all on table public.study_login_limits from public, anon, authenticated;
grant select,insert,update,delete on table public.study_login_limits to service_role;

create or replace function public.study_rate_hit(p_key text, p_limit integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  n integer;
  t timestamptz := pg_catalog.clock_timestamp();
begin
  insert into public.study_login_limits as lim(rate_key,window_start,hits)
  values (p_key,t,1)
  on conflict(rate_key) do update
    set hits=case when lim.window_start + interval '5 minutes' <= t
          then 1 else least(lim.hits+1, 1000000) end,
        window_start=case when lim.window_start + interval '5 minutes' <= t
          then t else lim.window_start end
  returning hits into n;
  return n <= p_limit;
end;
$$;
revoke all on function public.study_rate_hit(text,integer) from public,anon,authenticated,service_role;

create or replace function public.study_login_allow(p_identifier_hash text, p_ip_hash text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if p_identifier_hash is null or p_identifier_hash !~ '^[a-f0-9]{64}$'
     or p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;
  -- Small, invite-only app: global burst cap limits alias spraying, plus per-identifier and per-IP caps.
  if not public.study_rate_hit('global',150) then return false; end if;
  delete from public.study_login_limits where window_start < pg_catalog.now()-interval '1 hour';
  if not public.study_rate_hit('ip:' || p_ip_hash,60) then return false; end if;
  return public.study_rate_hit('username:' || p_identifier_hash,8);
end;
$$;
revoke all on function public.study_login_allow(text,text) from public,anon,authenticated;
grant execute on function public.study_login_allow(text,text) to service_role;

commit;
