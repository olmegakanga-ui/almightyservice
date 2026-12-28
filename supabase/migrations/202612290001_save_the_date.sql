-- Save the date : un lien unique par mariage et les réponses « oui » reçues
-- avant l'envoi des invitations. Le visiteur n'a aucun accès direct : le
-- serveur lit la page et enregistre les réponses.
begin;

create table public.save_the_dates (
  event_id   uuid primary key references public.events(id) on delete cascade,
  token      text not null unique check (token ~ '^[a-z0-9-]{6,80}$'),
  enabled    boolean not null default false,
  config     jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object' and length(config::text) < 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.save_the_date_responses (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid not null references public.events(id) on delete cascade,
  full_name  text not null check (length(full_name) between 3 and 80),
  name_key   text not null,
  phone      text not null check (phone ~ '^\+[0-9]{8,15}$'),
  side       text not null check (side in ('HOMME', 'FEMME')),
  days       smallint[] not null default '{}' check (days <@ '{1,2}'::smallint[]),
  party      text check (party in ('solo', 'couple')),
  guest_id   uuid references public.guests(id) on delete set null,
  ip_hash    text,
  created_at timestamptz not null default now(),
  unique (event_id, phone, name_key)
);
create index save_the_date_responses_recent on public.save_the_date_responses (event_id, ip_hash, created_at);
create index save_the_date_responses_guest on public.save_the_date_responses (guest_id);

alter table public.save_the_dates enable row level security;
alter table public.save_the_date_responses enable row level security;

revoke all on public.save_the_dates, public.save_the_date_responses from anon, authenticated;
grant select, insert, update on public.save_the_dates to authenticated;
grant select (id, event_id, full_name, phone, side, days, party, guest_id, created_at), update (party), delete
  on public.save_the_date_responses to authenticated;
grant select on public.save_the_dates to service_role;
grant select, insert, update on public.save_the_date_responses to service_role;

-- Réglages : modifiés par le superadmin, lus par les mariés (lien à partager)
create policy save_the_dates_read on public.save_the_dates for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));
create policy save_the_dates_create on public.save_the_dates for insert to authenticated
  with check ((select app_private.is_superadmin()));
create policy save_the_dates_edit on public.save_the_dates for update to authenticated
  using ((select app_private.is_superadmin())) with check ((select app_private.is_superadmin()));

-- Réponses : lues, triées (solo / couple) et supprimées par les mariés
create policy save_the_date_responses_read on public.save_the_date_responses for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));
create policy save_the_date_responses_edit on public.save_the_date_responses for update to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')))
  with check ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));
create policy save_the_date_responses_delete on public.save_the_date_responses for delete to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));

-- Ajoute à la liste des invités les réponses déjà classées solo ou couple.
-- Tout ou rien : si le plafond d'invitations est atteint, rien n'est ajouté.
create function public.add_save_the_date_guests(p_event_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r record;
  g uuid;
  added integer := 0;
  linked integer := 0;
begin
  if not (app_private.is_superadmin() or p_event_id in (select app_private.my_events('{couple}'))) then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;

  for r in
    select id, full_name, name_key, phone, side, party from public.save_the_date_responses
    where event_id = p_event_id and party is not null and guest_id is null
    order by created_at for update
  loop
    -- Même personne déjà dans la liste : on relie sans créer de doublon.
    select gu.id into g from public.guests gu
    where gu.event_id = p_event_id
      and right(regexp_replace(gu.phone, '\D', '', 'g'), 9) = right(r.phone, 9)
      and lower(btrim(gu.full_name)) = lower(r.full_name)
    limit 1;

    if g is null then
      insert into public.guests (event_id, full_name, phone, side, is_couple)
      values (p_event_id, r.full_name, r.phone, r.side, r.party = 'couple') returning id into g;
      added := added + 1;
    else
      linked := linked + 1;
    end if;
    update public.save_the_date_responses set guest_id = g where id = r.id;
  end loop;

  return jsonb_build_object('added', added, 'linked', linked);
end $$;
revoke all on function public.add_save_the_date_guests(uuid) from public, anon;
grant execute on function public.add_save_the_date_guests(uuid) to authenticated;

commit;
