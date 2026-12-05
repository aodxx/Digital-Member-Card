-- Digital Member Card database schema
-- Apply in Supabase SQL Editor. The app accesses these tables only from server actions
-- using the server-side service_role key. Never expose that key in a browser.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  line_user_id text not null unique,
  display_name text not null check (char_length(display_name) between 1 and 100),
  avatar_url text,
  phone_number text not null unique check (phone_number ~ '^0[0-9]{9}$'),
  member_code text not null unique default ('MEM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  total_points integer not null default 0 check (total_points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.point_logs (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  points_added integer not null check (points_added between 1 and 500),
  bill_amount numeric(12, 2) check (bill_amount is null or bill_amount >= 0),
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now()
);

create index if not exists point_logs_member_created_at_idx
  on public.point_logs (member_id, created_at desc);
create index if not exists point_logs_created_at_idx
  on public.point_logs (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists members_set_updated_at on public.members;
create trigger members_set_updated_at
before update on public.members
for each row execute function public.set_updated_at();

create or replace function public.add_member_points(
  p_member_id uuid,
  p_points integer,
  p_bill_amount numeric default null,
  p_note text default null
)
returns table (
  member_id uuid,
  display_name text,
  new_total_points integer,
  log_id uuid
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_new_total integer;
  v_log_id uuid;
begin
  if p_points is null or p_points < 1 or p_points > 500 then
    raise exception 'p_points must be between 1 and 500';
  end if;
  if p_bill_amount is not null and p_bill_amount < 0 then
    raise exception 'p_bill_amount must not be negative';
  end if;
  if p_note is not null and char_length(p_note) > 200 then
    raise exception 'p_note must be 200 characters or fewer';
  end if;

  update public.members as m
     set total_points = m.total_points + p_points
   where m.id = p_member_id
   returning m.display_name, m.total_points into v_display_name, v_new_total;

  if not found then
    raise exception 'member not found';
  end if;

  insert into public.point_logs (member_id, points_added, bill_amount, note)
  values (p_member_id, p_points, p_bill_amount, nullif(btrim(p_note), ''))
  returning id into v_log_id;

  return query select p_member_id, v_display_name, v_new_total, v_log_id;
end;
$$;

-- Restrict data access to the server-side service role used by this app.
alter table public.members enable row level security;
alter table public.point_logs enable row level security;
revoke all on public.members, public.point_logs from anon, authenticated;
revoke all on function public.add_member_points(uuid, integer, numeric, text) from public, anon, authenticated;
grant all on public.members, public.point_logs to service_role;
grant execute on function public.add_member_points(uuid, integer, numeric, text) to service_role;
