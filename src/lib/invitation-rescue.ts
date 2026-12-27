/**
 * Secours pour les réseaux instables : si le JavaScript de la page n'a pas
 * démarré après quelques secondes, l'invitation reste masquée derrière
 * l'enveloppe. Ce script, inclus dans le HTML, affiche alors le contenu et
 * propose de recharger. `markInvitationReady` annule le secours dès que React
 * prend la main, même tardivement.
 */
const DELAY_MS = 7000

export const INVITATION_RESCUE_SCRIPT = `(function(){
  setTimeout(function(){
    if(window.__inviteReady)return;
    var d=document,r=d.querySelectorAll('[data-invite-content],[data-invite-content] *');
    for(var i=0;i<r.length;i++){
      if(r[i].style&&r[i].style.opacity==='0'){
        r[i].setAttribute('data-invite-shown',/translate[XY]\\(-?\\d+px/.test(r[i].style.transform)?'move':'');
      }
    }
    d.documentElement.setAttribute('data-invite-rescue','');
    if(r.length&&window.__inviteSeen)window.__inviteSeen('view');
    var b=d.createElement('div');b.id='invite-rescue-bar';b.setAttribute('role','status');
    var t=d.createElement('span');t.textContent='Connexion lente. Rechargez la page pour répondre à l\u2019invitation.';
    var a=d.createElement('button');a.type='button';a.textContent='Recharger';
    a.onclick=function(){location.reload()};
    b.appendChild(t);b.appendChild(a);d.body.appendChild(b);
  },${DELAY_MS});
})()`

/** Renvoie true si le secours était déjà affiché : l'intro ne doit pas rejouer. */
export function markInvitationReady(): boolean {
  const rescued = document.documentElement.hasAttribute('data-invite-rescue')
  ;(window as Window & { __inviteReady?: boolean }).__inviteReady = true
  document.documentElement.removeAttribute('data-invite-rescue')
  document.querySelectorAll('[data-invite-shown]').forEach(el => el.removeAttribute('data-invite-shown'))
  document.getElementById('invite-rescue-bar')?.remove()
  return rescued
}
