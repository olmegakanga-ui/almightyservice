/**
 * Suivi des ouvertures. Le script est inclus dans le HTML pour fonctionner même
 * si le JavaScript de l'application ne démarre pas. Les robots d'aperçu
 * (WhatsApp…) n'exécutent pas de JavaScript : ils ne comptent donc pas.
 *
 * Étapes : `link` = lien ouvert, `view` = invitation affichée après l'enveloppe.
 */
export type OpeningStage = 'link' | 'view'

export const INVITATION_TRACKING_SCRIPT = `(function(){
  var sent={},token=location.pathname.split('/')[2];
  window.__inviteSeen=function(stage){
    if(!token||sent[stage])return;
    sent[stage]=1;
    try{
      var x=new XMLHttpRequest();
      x.open('POST','/api/invitation/opened',true);
      x.setRequestHeader('Content-Type','application/json');
      x.onerror=function(){sent[stage]=0};
      x.send(JSON.stringify({token:token,stage:stage}));
    }catch(e){}
  };
  window.__inviteSeen('link');
})()`

export function markInvitationSeen() {
  (window as Window & { __inviteSeen?: (stage: OpeningStage) => void }).__inviteSeen?.('view')
}

export type OpeningStatus = 'viewed' | 'link' | 'none'

/** Un invité qui a répondu a forcément vu son invitation, même avant le suivi. */
export function openingStatus(guest: {
  link_opened_at?: string | null
  invitation_viewed_at?: string | null
  rsvp_responses: { status: string } | null
}): OpeningStatus {
  const answered = guest.rsvp_responses && guest.rsvp_responses.status !== 'pending'
  if (guest.invitation_viewed_at || answered) return 'viewed'
  return guest.link_opened_at ? 'link' : 'none'
}
