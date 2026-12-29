-- Nouveaux styles d'invitation : enveloppe à sceau, faire-part animé complet, film.
alter table public.events drop constraint if exists events_presentation_style_check;
alter table public.events add constraint events_presentation_style_check
  check (presentation_style in ('classic', 'sealed', 'floral', 'animated', 'animated_full', 'film'));
