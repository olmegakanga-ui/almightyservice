// L'ancienne adresse est bloquée chez Airtel : on partage toujours la nouvelle.
export const publicOrigin = () =>
  window.location.hostname === 'almightyservice.vercel.app' ? 'https://www.almightyservice.com' : window.location.origin
