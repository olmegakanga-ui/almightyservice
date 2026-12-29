-- Les personnes qui ne pourront pas venir laissent aussi leur nom (téléphone facultatif).
begin;

alter table public.save_the_date_responses add column attending boolean not null default true;
alter table public.save_the_date_responses drop constraint save_the_date_responses_phone_check;
alter table public.save_the_date_responses add constraint save_the_date_responses_phone_check
  check (phone ~ '^\+[0-9]{8,15}$' or (not attending and phone = ''));
alter table public.save_the_date_responses add constraint save_the_date_responses_absent_check
  check (attending or (party is null and days = '{}'));
grant select (attending) on public.save_the_date_responses to authenticated;

commit;
