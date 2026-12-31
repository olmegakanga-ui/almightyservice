export interface DemoGuest {
  id: number
  name: string
  side: 'HOMME' | 'FEMME'
  couple: boolean
  table: string
  opening: 'viewed' | 'link' | 'none'
  status: 'pending' | 'confirmed' | 'declined'
  drinks: string[]
  message: string
}

// Personnes inventées. H/F : côté, c : couple, + confirmé, - décliné, ? vue sans réponse, . pas ouverte
const ROWS: [string, string, string, string[], string?][] = [
  ['M. et Mme Ilunga',   'Hc+', 'Orchidée', ['Vin rouge', 'Eau minérale'], 'Que Dieu bénisse votre foyer. Nous serons là, au premier rang !'],
  ['Prisca Mbala',       'F+',  'Orchidée', ['Jus de fruits frais'], 'Ma Sarah se marie ! J’ai déjà choisi ma robe.'],
  ['Trésor Kabeya',      'H+',  'Jasmin',   ['Bière', 'Champagne']],
  ['M. et Mme Nsimba',   'Fc+', 'Jasmin',   ['Soda', 'Vin blanc'], 'Longue vie à vous deux, avec toute notre affection.'],
  ['Déborah Lukusa',     'F?',  'Jasmin',   []],
  ['Patrick Mutombo',    'H+',  'Lys',      ['Bière']],
  ['Ruth Kapinga',       'F+',  'Lys',      ['Champagne', 'Jus de fruits frais'], 'Tellement heureuse pour vous !'],
  ['M. et Mme Tshibangu', 'Hc?', 'Lys',     []],
  ['Exaucé Mavungu',     'H-',  '',         []],
  ['Gloria Nzuzi',       'F+',  'Pivoine',  ['Eau minérale']],
  ['Christian Bokungu',  'H+',  'Pivoine',  ['Vin rouge', 'Bière'], 'Nathan, enfin ! On va danser jusqu’au matin.'],
  ['M. et Mme Kalala',   'Fc+', 'Pivoine',  ['Champagne', 'Soda']],
  ['Junior Makiese',     'H.',  '',         []],
  ['Esther Mwamba',      'F.',  'Tulipe',   []],
  ['M. et Mme Lombo',    'Hc+', 'Tulipe',   ['Vin blanc', 'Jus de fruits frais']],
  ['Rachel Ngalula',     'F?',  'Tulipe',   []],
]

export const DEMO_GUESTS: DemoGuest[] = ROWS.map(([name, code, table, drinks, message = ''], i) => ({
  id: i + 1, name, table, drinks, message,
  side:    code[0] === 'H' ? 'HOMME' : 'FEMME',
  couple:  code.includes('c'),
  opening: code.endsWith('.') ? 'none' : 'viewed',
  status:  code.endsWith('+') ? 'confirmed' : code.endsWith('-') ? 'declined' : 'pending',
}))

export const DRINK_CATEGORY: Record<string, string> = {
  'Vin rouge': 'Avec alcool', 'Vin blanc': 'Avec alcool', 'Bière': 'Avec alcool', 'Champagne': 'Avec alcool',
  'Eau minérale': 'Sans alcool', 'Jus de fruits frais': 'Sans alcool', 'Soda': 'Sans alcool',
}
