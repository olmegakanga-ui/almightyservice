const DAYS   = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi']
const MONTHS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']

/**
 * Les dates sont enregistrées en heure locale de Kinshasa mais étiquetées UTC.
 * Renvoie l'instant réel (UTC+1), pour les calculs de durée.
 */
export function eventInstant(iso: string) {
  return new Date(`${iso.slice(0, 10)}T${iso.slice(11, 19) || '00:00:00'}+01:00`)
}

export function parseEventDate(iso: string) {
  const [datePart, timePart = '00:00'] = iso.split('T')
  const [y, m, d] = datePart.split('-').map(Number)
  const [h, min]  = timePart.slice(0, 5).split(':')
  // Date en UTC pour obtenir le bon jour de semaine sans décalage
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return {
    dayName:   DAYS[dow],
    dayNumber: d,
    monthName: MONTHS[m - 1],
    year:      y,
    time:      `${h}h${min}`,
    full:      `${d} ${MONTHS[m - 1]} ${y}`,
    fullLong:  `${DAYS[dow]} ${d} ${MONTHS[m - 1]} ${y}`,
  }
}
