export const SITE_URL      = 'https://www.almightyservice.com'
export const PHONE_DISPLAY = '0819 890 918'
export const PHONE_E164    = '+243819890918'
export const PHONE_HREF    = `tel:${PHONE_E164}`

export const whatsappLink = (text: string, phone = PHONE_E164) =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export const SIGNATURE = 'L’excellence au service de vos ambitions'

export const WHATSAPP_HELLO = 'Bonjour Almighty Service, je vous écris depuis votre site.'
