-- Existing invitations keep their section order and legacy gift message.
alter table public.events
  add column if not exists reception_genres text[] not null default '{}',
  add column if not exists reception_title text,
  add column if not exists reception_message text,
  add column if not exists preferred_gift text check (preferred_gift in ('envelope', 'present')),
  add column if not exists invitation_gift_note text;
