-- Étape 2/2 : ferme l'accès public à la base. À appliquer APRÈS le déploiement
-- du code qui passe par le serveur.
--   * visiteur anonyme : aucun accès direct ;
--   * mariés / protocole : uniquement leur mariage ;
--   * superadmin : tout.
begin;

create schema if not exists app_private;
revoke all on schema app_private from public, anon;
grant usage on schema app_private to authenticated;

create or replace function app_private.is_superadmin()
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (
    select from public.event_users eu
    join auth.users u on lower(u.email) = lower(eu.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null and eu.role = 'superadmin'
  )
$$;

create or replace function app_private.my_events(p_roles text[])
returns setof uuid language sql stable security definer set search_path to '' as $$
  select eu.event_id from public.event_users eu
  join auth.users u on lower(u.email) = lower(eu.email)
  where u.id = auth.uid() and u.email_confirmed_at is not null and eu.role = any(p_roles)
$$;

create or replace function app_private.my_email()
returns text language sql stable security definer set search_path to '' as $$
  select lower(u.email) from auth.users u
  where u.id = auth.uid() and u.email_confirmed_at is not null
$$;

revoke all on function app_private.is_superadmin(), app_private.my_events(text[]), app_private.my_email() from public, anon;
grant execute on function app_private.is_superadmin(), app_private.my_events(text[]), app_private.my_email() to authenticated;

-- Supprime toutes les anciennes règles ouvertes.
do $$
declare p record;
begin
  for p in select tablename, policyname from pg_policies where schemaname = 'public' and tablename in (
    'events','guests','guest_tables','qr_codes','whatsapp_messages','rsvp_responses',
    'drink_selections','guestbook_entries','gift_choices','checkin_logs','event_users')
  loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop;
end $$;

revoke all on public.events, public.guests, public.guest_tables, public.qr_codes, public.whatsapp_messages,
  public.rsvp_responses, public.drink_selections, public.guestbook_entries, public.gift_choices,
  public.checkin_logs, public.event_users from anon, authenticated;

grant select, insert, update on public.events to authenticated;
grant select, insert, update, delete on public.guests, public.guest_tables, public.event_users to authenticated;
grant select on public.rsvp_responses, public.drink_selections, public.guestbook_entries,
  public.gift_choices, public.checkin_logs, public.whatsapp_messages to authenticated;

-- Mariages
create policy events_read on public.events for select to authenticated
  using ((select app_private.is_superadmin()) or id in (select app_private.my_events('{couple,protocole}')));
create policy events_create on public.events for insert to authenticated
  with check ((select app_private.is_superadmin()));
create policy events_edit on public.events for update to authenticated
  using ((select app_private.is_superadmin())) with check ((select app_private.is_superadmin()));

-- Invités et tables : lecture par l'équipe du mariage, écriture par les mariés
create policy guests_read on public.guests for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple,protocole}')));
create policy guests_write on public.guests for all to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')))
  with check ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));
create policy guest_tables_read on public.guest_tables for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple,protocole}')));
create policy guest_tables_write on public.guest_tables for all to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')))
  with check ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));

-- Réponses : écrites par le serveur seulement
create policy rsvp_read on public.rsvp_responses for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple,protocole}')));
create policy drinks_read on public.drink_selections for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple,protocole}')));
create policy checkin_logs_read on public.checkin_logs for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple,protocole}')));
create policy guestbook_read on public.guestbook_entries for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));
create policy gifts_read on public.gift_choices for select to authenticated
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{couple}')));
create policy whatsapp_read on public.whatsapp_messages for select to authenticated
  using ((select app_private.is_superadmin()));

-- Accès : chacun voit sa ligne, seul le superadmin gère
create policy event_users_read on public.event_users for select to authenticated
  using ((select app_private.is_superadmin()) or lower(email) = (select app_private.my_email()));
create policy event_users_manage on public.event_users for all to authenticated
  using ((select app_private.is_superadmin())) with check ((select app_private.is_superadmin()));

-- Fonctions à privilèges élevés : serveur uniquement
revoke all on function public.checkin_guest(uuid, timestamptz, text),
  public.get_guest_checkin_status(uuid), public.get_pending_whatsapp_messages(uuid)
  from public, anon, authenticated;
grant execute on function public.checkin_guest(uuid, timestamptz, text),
  public.get_guest_checkin_status(uuid), public.get_pending_whatsapp_messages(uuid) to service_role;
alter function public.checkin_guest(uuid, timestamptz, text) set search_path = public, pg_temp;
alter function public.get_guest_checkin_status(uuid) set search_path = public, pg_temp;
alter function public.get_pending_whatsapp_messages(uuid) set search_path = public, pg_temp;

commit;
