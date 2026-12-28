import { createRng, type Rng } from '@/lib/testdata/random';
import type { Row } from '@/lib/testdata/format';

interface Locale {
  label: string;
  first: string[];
  last: string[];
  cities: string[];
}

export const LOCALES = {
  AE: {
    label: 'United Arab Emirates',
    first: ['Ahmed', 'Mariam', 'Khalid', 'Fatima', 'Omar', 'Aisha', 'Saeed', 'Noura', 'Hamad', 'Latifa', 'Yousef', 'Hessa'],
    last: ['Al Mansoori', 'Al Hashimi', 'Al Suwaidi', 'Al Ketbi', 'Al Marri', 'Al Shamsi', 'Al Zaabi', 'Al Nuaimi', 'Al Falasi', 'Al Mazrouei'],
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Al Ain', 'Fujairah'],
  },
  BR: {
    label: 'Brazil',
    first: ['João', 'Ana', 'Antônio', 'Beatriz', 'Caio', 'Letícia', 'Marcos', 'Júlia', 'Rafael', 'Camila', 'Vinícius', 'Lúcia'],
    last: ['da Silva', 'Souza', 'Conceição', 'Araújo', 'Gonçalves', 'Oliveira', 'Magalhães', 'Ribeiro', 'Falcão', 'dos Santos'],
    cities: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Curitiba', 'Belém'],
  },
  FR: {
    label: 'France',
    first: ['Chloé', 'Hugo', 'Zoé', 'Léo', 'Inès', 'François', 'Camille', 'Théo', 'Élodie', 'Lucas', 'Noémie', 'Jules'],
    last: ['Lefèvre', 'Moreau', 'Garnier', 'Béranger', 'Rousseau', 'Le Gall', 'Fournier', 'Mercier', 'Dubois', "D'Aubigny"],
    cities: ['Paris', 'Lyon', 'Marseille', 'Nîmes', 'Orléans', 'Toulouse'],
  },
  DE: {
    label: 'Germany',
    first: ['Jürgen', 'Anna', 'Lukas', 'Zoë', 'Felix', 'Käthe', 'Jonas', 'Lena', 'Björn', 'Mia', 'Paul', 'Greta'],
    last: ['Müller', 'Schäfer', 'Weiß', 'Krüger', 'Schmidt', 'Fischer', 'von Berg', 'Köhler', 'Hoffmann', 'Bauer'],
    cities: ['Berlin', 'München', 'Köln', 'Düsseldorf', 'Hamburg', 'Leipzig'],
  },
  IN: {
    label: 'India',
    first: ['Aarav', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Kavya', 'Arjun', 'Meera', 'Karthik', 'Divya', 'Harpreet', 'Sneha'],
    last: ['Sharma', 'Iyer', 'Patel', 'Reddy', 'Singh', 'Nair', 'Gupta', 'Banerjee', 'Kulkarni', 'Verma'],
    cities: ['Mumbai', 'Bengaluru', 'Indore', 'Delhi', 'Chennai', 'Kolkata'],
  },
  ID: {
    label: 'Indonesia',
    first: ['Budi', 'Siti', 'Agus', 'Dewi', 'Rizky', 'Putri', 'Eko', 'Ayu', 'Dimas', 'Wulan', 'Bayu', 'Indah'],
    last: ['Santoso', 'Wijaya', 'Pratama', 'Lestari', 'Hidayat', 'Siregar', 'Nugroho', 'Kusuma', 'Saputra', 'Halim'],
    cities: ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Denpasar', 'Semarang'],
  },
  MX: {
    label: 'Mexico',
    first: ['José', 'María', 'Ángel', 'Sofía', 'Andrés', 'Ximena', 'Raúl', 'Lucía', 'Íñigo', 'Valeria', 'Héctor', 'Renata'],
    last: ['García López', 'Muñoz Peña', 'Hernández Ruiz', 'Núñez Vega', 'Ramírez Cruz', 'Ibáñez Mora', 'Torres Díaz', 'Castro Gil'],
    cities: ['Ciudad de México', 'Monterrey', 'Mérida', 'León', 'Querétaro', 'Guadalajara'],
  },
  NG: {
    label: 'Nigeria',
    first: ['Chinedu', 'Amaka', 'Tunde', 'Ngozi', 'Emeka', 'Zainab', 'Femi', 'Halima', 'Obinna', 'Yetunde', 'Musa', 'Ifeoma'],
    last: ['Okafor', 'Adeyemi', 'Balogun', 'Eze', 'Bello', 'Okonkwo', 'Ibrahim', 'Adebayo', 'Nwosu', 'Danjuma'],
    cities: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Enugu', 'Port Harcourt'],
  },
  PH: {
    label: 'Philippines',
    first: ['Juan Miguel', 'Maria Clara', 'Jose', 'Angelica', 'Paolo', 'Kristine', 'Ramon', 'Liza', 'Carlo', 'Bea', 'Mark Anthony', 'Joy'],
    last: ['Santos', 'Reyes', 'Dela Cruz', 'Bautista', 'Garcia', 'Villanueva', 'Aquino', 'Mendoza', 'Pangilinan', 'De Guzman'],
    cities: ['Manila', 'Quezon City', 'Cebu City', 'Davao City', 'Makati', 'Baguio'],
  },
  GB: {
    label: 'United Kingdom',
    first: ['Oliver', 'Amelia', 'Harry', 'Isla', 'George', 'Siân', 'Jack', 'Freya', 'Callum', 'Poppy', 'Alfie', 'Grace'],
    last: ['Smith', "O'Connor", 'Taylor', 'Hughes', 'Smith-Jones', 'MacLeod', 'Walker', 'Patterson', 'Evans', 'Clarke'],
    cities: ['London', 'Manchester', 'Cardiff', 'Edinburgh', 'Leeds', 'Belfast'],
  },
  US: {
    label: 'United States',
    first: ['Liam', 'Emma', 'Noah', 'Olivia', 'Mason', 'Ava', 'Ethan', 'Mia', 'Logan', 'Harper', 'Carlos', 'Zoe'],
    last: ['Johnson', 'Williams', 'Brown', 'Davis', 'Rodriguez', 'Miller', 'Wilson', 'Nguyen', 'Anderson', 'Lee'],
    cities: ['New York', 'Chicago', 'Austin', 'Seattle', 'Denver', 'Miami'],
  },
} satisfies Record<string, Locale>;

export type LocaleId = keyof typeof LOCALES;
export const isLocale = (id: string): id is LocaleId => Object.hasOwn(LOCALES, id);

const AU_MOBILES = ['570006', '570156', '570157', '570158', '570159', '570110', '570313', '570737', '571266', '571491', '571804', '572549'];
const US_AREAS = ['212', '312', '415', '512', '206', '303', '305', '617'];

/** Number ranges regulators keep unassigned for film and TV, so a test SMS reaches nobody. */
export const PHONE_RANGES = {
  GB: { label: 'UK mobile (+44 7700 900xxx)', make: (r: Rng) => `+447700900${r.digits(3)}` },
  US: { label: 'US (+1 xxx 555 01xx)', make: (r: Rng) => `+1${r.pick(US_AREAS)}55501${r.digits(2)}` },
  FR: { label: 'France mobile (+33 6 39 98 xx xx)', make: (r: Rng) => `+3363998${r.digits(4)}` },
  AU: { label: 'Australia mobile (+61 491 57x xxx)', make: (r: Rng) => `+61491${r.pick(AU_MOBILES)}` },
} as const;

export type PhoneRange = keyof typeof PHONE_RANGES;
export const isPhoneRange = (id: string): id is PhoneRange => Object.hasOwn(PHONE_RANGES, id);

/** ASCII email local part: "João da Silva" → "joao.dasilva". */
export function emailName(first: string, last: string): string {
  const clean = (s: string) => s.replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase();
  return `${clean(first)}.${clean(last)}`;
}

export function generatePeople(locale: LocaleId, phone: PhoneRange, count: number, seed: string): Row[] {
  const { first, last, cities } = LOCALES[locale];
  const rng = createRng(`people:${locale}:${phone}:${seed}`);
  return Array.from({ length: count }, (_, i) => {
    const firstName = rng.pick(first);
    const lastName = rng.pick(last);
    // 1960 to 2004: always an adult.
    const born = new Date(Date.UTC(1960 + rng.int(45), 0, 1 + rng.int(365))).toISOString().slice(0, 10);
    return {
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      // The row number keeps emails unique within a batch.
      email: `${emailName(firstName, lastName)}${i + 1}@example.com`,
      phone: PHONE_RANGES[phone].make(rng),
      dateOfBirth: born,
      city: rng.pick(cities),
      country: locale,
    };
  });
}
