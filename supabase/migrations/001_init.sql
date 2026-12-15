-- Andrea Barbershop booking schema, RLS policies, and atomic booking RPCs
-- Follows Supabase Postgres & RLS best practices (no public PII exposure, no double-booking)

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------------
-- 1. Tables & Constraints
-- ---------------------------------------------------------------------------

create table if not exists public.timeslots (
  id uuid primary key default gen_random_uuid(),
  start_time timestamptz not null,
  end_time timestamptz not null,
  created_at timestamptz not null default now(),
  constraint timeslots_end_after_start check (end_time > start_time),
  constraint timeslots_reasonable_duration check (end_time - start_time <= interval '4 hours'),
  constraint timeslots_no_overlap exclude using gist (tstzrange(start_time, end_time, '[)') with &&)
);

create index if not exists timeslots_start_time_idx
  on public.timeslots (start_time);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  timeslot_id uuid not null unique references public.timeslots(id) on delete cascade,
  first_name text not null check (char_length(btrim(first_name)) between 1 and 80),
  last_name text not null check (char_length(btrim(last_name)) between 1 and 80),
  phone text not null check (char_length(btrim(phone)) between 6 and 30),
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Row Level Security & Least-Privilege Grants
-- ---------------------------------------------------------------------------

alter table public.timeslots enable row level security;
alter table public.reservations enable row level security;

revoke all on public.timeslots from anon, authenticated;
revoke all on public.reservations from anon, authenticated;

grant select, insert, update, delete on public.timeslots to authenticated;
grant select, delete on public.reservations to authenticated;

-- Timeslots policies (authenticated non-anonymous barber only)
drop policy if exists "barber_select_timeslots" on public.timeslots;
create policy "barber_select_timeslots"
  on public.timeslots
  for select
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "barber_insert_timeslots" on public.timeslots;
create policy "barber_insert_timeslots"
  on public.timeslots
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "barber_update_timeslots" on public.timeslots;
create policy "barber_update_timeslots"
  on public.timeslots
  for update
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  )
  with check (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "barber_delete_timeslots" on public.timeslots;
create policy "barber_delete_timeslots"
  on public.timeslots
  for delete
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

-- Reservations policies (authenticated non-anonymous barber only; public never reads PII)
drop policy if exists "barber_select_reservations" on public.reservations;
create policy "barber_select_reservations"
  on public.reservations
  for select
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "barber_delete_reservations" on public.reservations;
create policy "barber_delete_reservations"
  on public.reservations
  for delete
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

-- ---------------------------------------------------------------------------
-- 3. Public RPCs (Zero PII Exposure + Atomic Double-Booking Prevention)
-- ---------------------------------------------------------------------------

create or replace function public.get_public_timeslots()
returns table (
  id uuid,
  start_time timestamptz,
  end_time timestamptz,
  is_available boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    t.id,
    t.start_time,
    t.end_time,
    (r.id is null) as is_available
  from public.timeslots as t
  left join public.reservations as r
    on r.timeslot_id = t.id
  where t.start_time >= now()
  order by t.start_time asc;
$$;

revoke all on function public.get_public_timeslots() from PUBLIC;
grant execute on function public.get_public_timeslots() to anon, authenticated;

create or replace function public.book_timeslot(
  p_timeslot_id uuid,
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_first_name text := btrim(coalesce(p_first_name, ''));
  v_last_name text := btrim(coalesce(p_last_name, ''));
  v_phone text := btrim(coalesce(p_phone, ''));
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_slot record;
  v_res_id uuid;
begin
  if char_length(v_first_name) < 1 or char_length(v_first_name) > 80 then
    raise exception 'INVALID_FIRST_NAME' using errcode = 'P0001';
  end if;

  if char_length(v_last_name) < 1 or char_length(v_last_name) > 80 then
    raise exception 'INVALID_LAST_NAME' using errcode = 'P0001';
  end if;

  if char_length(v_phone) < 6 or char_length(v_phone) > 30 then
    raise exception 'INVALID_PHONE' using errcode = 'P0001';
  end if;

  if v_note is not null and char_length(v_note) > 500 then
    raise exception 'INVALID_NOTE' using errcode = 'P0001';
  end if;

  -- Lock target timeslot row to serialize concurrent bookings cleanly
  select t.id, t.start_time, t.end_time
    into v_slot
  from public.timeslots as t
  where t.id = p_timeslot_id
  for update;

  if not found then
    raise exception 'SLOT_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_slot.start_time <= now() then
    raise exception 'SLOT_IN_PAST' using errcode = 'P0001';
  end if;

  begin
    insert into public.reservations (timeslot_id, first_name, last_name, phone, note)
    values (p_timeslot_id, v_first_name, v_last_name, v_phone, v_note)
    returning id into v_res_id;
  exception
    when unique_violation then
      raise exception 'SLOT_ALREADY_BOOKED' using errcode = 'P0001';
  end;

  return jsonb_build_object(
    'reservation_id', v_res_id,
    'timeslot_id', v_slot.id,
    'start_time', v_slot.start_time,
    'end_time', v_slot.end_time
  );
end;
$$;

revoke all on function public.book_timeslot(uuid, text, text, text, text) from PUBLIC;
grant execute on function public.book_timeslot(uuid, text, text, text, text) to anon, authenticated;
