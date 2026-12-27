-- Suivi des ouvertures : première ouverture du lien, puis premier affichage
-- de l'invitation (après l'enveloppe). NULL = pas encore constaté.
alter table public.guests
  add column if not exists link_opened_at timestamptz,
  add column if not exists invitation_viewed_at timestamptz;
