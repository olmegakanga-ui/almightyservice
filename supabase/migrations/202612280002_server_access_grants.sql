-- Étape 1/2 : le serveur du site peut lire et écrire les données des invités.
-- À appliquer AVANT de déployer le code qui utilise la clé serveur.
grant select, insert, update, delete on
  public.guests, public.rsvp_responses, public.drink_selections,
  public.guestbook_entries, public.gift_choices,
  public.checkin_logs, public.whatsapp_messages
to service_role;
