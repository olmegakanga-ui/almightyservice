-- Accès propre au save the date : il n'ouvre que les réponses, et l'accès
-- « couple » du mariage ne les ouvre plus.
begin;

alter table public.event_users drop constraint event_users_role_check;
alter table public.event_users add constraint event_users_role_check
  check (role in ('couple', 'protocole', 'superadmin', 'save_the_date'));

alter policy save_the_dates_read on public.save_the_dates
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{save_the_date}')));
alter policy save_the_date_responses_read on public.save_the_date_responses
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{save_the_date}')));
alter policy save_the_date_responses_edit on public.save_the_date_responses
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{save_the_date}')))
  with check ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{save_the_date}')));
alter policy save_the_date_responses_delete on public.save_the_date_responses
  using ((select app_private.is_superadmin()) or event_id in (select app_private.my_events('{save_the_date}')));

-- La liste des invités appartient au mariage : seul le superadmin y verse les réponses.
create or replace function public.add_save_the_date_guests(p_event_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r record;
  g uuid;
  added integer := 0;
  linked integer := 0;
begin
  if not app_private.is_superadmin() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;

  for r in
    select id, full_name, phone, side, party from public.save_the_date_responses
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

commit;
