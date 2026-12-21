-- One invitation = one guest record, even when it admits two people.
-- Run in a single transaction. Prevent concurrent writes during the baseline.
lock table public.events, public.guests in share row exclusive mode;

create schema invitation_limits;
revoke all on schema invitation_limits from public, anon, authenticated;

-- Pin the verified Auth identity once. Editing event_users must never grant
-- another user the ability to increase a limit. Rotation requires a DB admin.
create table invitation_limits.owner_account (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users(id) on delete cascade
);
insert into invitation_limits.owner_account (user_id)
select distinct u.id
from auth.users u join public.event_users e on lower(e.email) = lower(u.email)
where e.role = 'superadmin' and u.email_confirmed_at is not null and u.deleted_at is null;
do $$
begin
  if not exists (select from invitation_limits.owner_account) then
    raise exception 'Compte superadministrateur confirmé introuvable';
  end if;
end $$;

create table invitation_limits.usage_by_event (
  event_id uuid primary key references public.events(id) on delete cascade,
  used_count integer not null default 0 check (used_count >= 0),
  capacity integer not null default 0 check (capacity >= used_count)
);
revoke all on all tables in schema invitation_limits from public, anon, authenticated;

-- No implicit cap on existing weddings. Opt in individually after verifying
-- the contracted quantity. New weddings start at zero.
create function invitation_limits.start_event()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into invitation_limits.usage_by_event(event_id) values (new.id)
    on conflict do nothing;
  return null;
end $$;
revoke all on function invitation_limits.start_event() from public, anon, authenticated;
create trigger start_invitation_quota after insert on public.events
for each row execute function invitation_limits.start_event();

create function invitation_limits.track_guest()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  can_extend boolean;
begin
  if tg_op = 'UPDATE' then
    if new.event_id is distinct from old.event_id and exists (
      select from invitation_limits.usage_by_event where event_id in (new.event_id,old.event_id)
    ) then
      raise exception 'Une invitation ne peut pas changer de mariage.';
    end if;
    return null;
  end if;

  if tg_op = 'DELETE' then
    update invitation_limits.usage_by_event set used_count = used_count - 1
    where event_id = old.event_id;
    return null;
  end if;

  select exists(select from invitation_limits.owner_account where user_id = auth.uid())
    into can_extend;


  -- Conditional UPDATE serializes writers on the same event. A rejected row
  -- rolls back the whole INSERT, including earlier rows in a CSV batch.
  update invitation_limits.usage_by_event
  set used_count = used_count + 1, capacity = greatest(capacity, used_count + 1)
  where event_id = new.event_id and (used_count < capacity or can_extend);
  if not found and exists (select from invitation_limits.usage_by_event where event_id = new.event_id) then
    raise exception 'Plafond d’invitations atteint. Contactez AlmightyService pour ajouter des invitations.';
  end if;
  return null;
end $$;
revoke all on function invitation_limits.track_guest() from public, anon, authenticated;
create trigger enforce_invitation_quota
after insert or delete or update of event_id on public.guests
for each row execute function invitation_limits.track_guest();

create function public.invitation_quota(p_event_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'used', coalesce(q.used_count, 0),
    'capacity', coalesce(q.capacity, 0),
    'can_extend', exists(select from invitation_limits.owner_account where user_id = auth.uid())
  )
  from public.events e
  join invitation_limits.usage_by_event q on q.event_id = e.id
  where e.id = p_event_id and (
    exists(select from invitation_limits.owner_account where user_id = auth.uid())
    or exists(select from public.event_users eu join auth.users u on lower(eu.email) = lower(u.email)
              where eu.event_id = e.id and u.id = auth.uid() and u.email_confirmed_at is not null)
  );
$$;
revoke all on function public.invitation_quota(uuid) from public, anon;
grant execute on function public.invitation_quota(uuid) to authenticated;
