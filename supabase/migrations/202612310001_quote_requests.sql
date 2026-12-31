-- Demandes de devis envoyées depuis le site. Le visiteur n'a aucun accès
-- direct : le serveur enregistre, le superadmin lit et classe.
begin;

create table public.quote_requests (
  id         uuid primary key default gen_random_uuid(),
  service    text not null check (service in ('invitations', 'numerique', 'informatique', 'evenementiel', 'wedding')),
  full_name  text not null check (length(full_name) between 2 and 80),
  phone      text not null check (phone ~ '^\+[0-9]{8,15}$'),
  event_date date,
  message    text not null default '' check (length(message) <= 1500),
  status     text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  ip_hash    text,
  created_at timestamptz not null default now()
);
create index quote_requests_recent on public.quote_requests (created_at desc);

alter table public.quote_requests enable row level security;
revoke all on public.quote_requests from anon, authenticated;
grant select (id, service, full_name, phone, event_date, message, status, created_at), update (status), delete
  on public.quote_requests to authenticated;
grant select, insert on public.quote_requests to service_role;

create policy quote_requests_read on public.quote_requests for select to authenticated
  using ((select app_private.is_superadmin()));
create policy quote_requests_edit on public.quote_requests for update to authenticated
  using ((select app_private.is_superadmin())) with check ((select app_private.is_superadmin()));
create policy quote_requests_delete on public.quote_requests for delete to authenticated
  using ((select app_private.is_superadmin()));

commit;
