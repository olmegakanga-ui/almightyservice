alter table public.events
  add column if not exists show_section_numbers boolean not null default true;
