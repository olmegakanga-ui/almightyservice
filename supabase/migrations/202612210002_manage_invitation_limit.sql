-- A null target reads the current state. Only the pinned Auth account may
-- read this administrative view or set a capacity. Couples keep the read RPC.
create function public.manage_invitation_limit(
  p_event_id uuid, p_capacity integer, p_expected integer
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  total integer;
  previous integer;
begin
  if not exists (select from invitation_limits.owner_account where user_id = auth.uid()) then
    raise exception using errcode = '42501', message = 'Accès réservé au propriétaire.';
  end if;
  if not exists (select from public.events where id = p_event_id) then
    raise exception 'Mariage introuvable.';
  end if;

  if p_capacity is not null then
    if p_capacity < 0 then raise exception 'Le plafond doit être positif ou nul.'; end if;
    -- Only the first configuration of a legacy wedding needs to synchronize
    -- with guest writes that were not yet tracked by the counter.
    if p_expected is null then
      lock table public.guests in share row exclusive mode;
    end if;
    select used_count, capacity into total, previous
      from invitation_limits.usage_by_event where event_id = p_event_id for update;
    if previous is distinct from p_expected then
      raise exception 'Le plafond a changé. Actualisez avant de réessayer.';
    end if;
    if previous is null then
      select count(*) into total from public.guests where event_id = p_event_id;
    end if;
    if p_capacity < total then
      raise exception 'Il existe déjà % invitations. Actualisez et choisissez un plafond suffisant.', total;
    end if;
    if previous is null then
      insert into invitation_limits.usage_by_event(event_id, used_count, capacity)
      values (p_event_id, total, p_capacity);
    else
      update invitation_limits.usage_by_event set capacity = p_capacity where event_id = p_event_id;
    end if;
    previous := p_capacity;
  else
    select used_count, capacity into total, previous
      from invitation_limits.usage_by_event where event_id = p_event_id;
    if previous is null then
      select count(*) into total from public.guests where event_id = p_event_id;
    end if;
  end if;
  return jsonb_build_object('used', total, 'capacity', previous);
end $$;
revoke all on function public.manage_invitation_limit(uuid,integer,integer) from public, anon;
grant execute on function public.manage_invitation_limit(uuid,integer,integer) to authenticated;
