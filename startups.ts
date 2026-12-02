import { supabase } from './supabase'

// Fictional sample data. Every listing UI must show a "Sample data" note.
export type Stage = 'Pre-seed' | 'Seed' | 'Series A' | 'Series B'
export type Sector = 'HealthTech' | 'ClimateTech' | 'FinTech' | 'AI' | 'EdTech' | 'Logistics' | 'Commerce'
export type Region = 'North America' | 'Europe' | 'Asia' | 'Latin America' | 'Africa'

export interface Startup {
  id: string
  name: string
  tagline: string
  sector: Sector
  stage: Stage
  city: string
  region: Region
  seeking: number
  committed: number
  founded: number
  team: { name: string; role: string }[]
  traction: { label: string; value: string }[]
  about: string
}

export const SECTORS: Sector[] = ['HealthTech', 'ClimateTech', 'FinTech', 'AI', 'EdTech', 'Logistics', 'Commerce']
export const STAGES: Stage[] = ['Pre-seed', 'Seed', 'Series A', 'Series B']
export const REGIONS: Region[] = ['North America', 'Europe', 'Asia', 'Latin America', 'Africa']

export const startups: Startup[] = [
  { id: 'northstar-health', name: 'Northstar Health', tagline: 'Preventive care plans that follow patients between clinic visits.', sector: 'HealthTech', stage: 'Seed', city: 'Toronto', region: 'North America', seeking: 750_000, committed: 412_000, founded: 2023,
    team: [{ name: 'Priya Raman', role: 'CEO' }, { name: 'Marcus Leblanc', role: 'CTO' }],
    traction: [{ label: 'Clinics live', value: '37' }, { label: 'Monthly patients', value: '8,940' }, { label: 'MoM growth', value: '14.2%' }],
    about: 'Northstar connects family clinics with a remote monitoring layer so care teams catch risk early. Clinics pay per enrolled patient.' },
  { id: 'terraloop', name: 'TerraLoop', tagline: 'Turns commercial food waste into compost credits for city farms.', sector: 'ClimateTech', stage: 'Pre-seed', city: 'Berlin', region: 'Europe', seeking: 400_000, committed: 118_500, founded: 2024,
    team: [{ name: 'Lena Hoffmann', role: 'CEO' }, { name: 'Tobias Krämer', role: 'COO' }],
    traction: [{ label: 'Restaurants', value: '63' }, { label: 'Tonnes diverted', value: '211' }, { label: 'Pilot cities', value: '2' }],
    about: 'TerraLoop runs pickup routes for restaurants and sells verified compost to urban growers, closing the loop locally.' },
  { id: 'ledgerleaf', name: 'LedgerLeaf', tagline: 'Cash flow forecasts small businesses can read in one minute.', sector: 'FinTech', stage: 'Series A', city: 'Singapore', region: 'Asia', seeking: 3_500_000, committed: 2_310_000, founded: 2021,
    team: [{ name: 'Wei Ling Tan', role: 'CEO' }, { name: 'Arjun Mehta', role: 'CTO' }, { name: 'Sofia Reyes', role: 'Head of Growth' }],
    traction: [{ label: 'Paying SMBs', value: '4,180' }, { label: 'ARR', value: '$1.37M' }, { label: 'Net retention', value: '118%' }],
    about: 'LedgerLeaf plugs into bank feeds and invoicing tools to predict the next 90 days of cash, with alerts before a shortfall.' },
  { id: 'cargomind', name: 'CargoMind', tagline: 'Route planning for regional freight that cuts empty miles.', sector: 'Logistics', stage: 'Seed', city: 'São Paulo', region: 'Latin America', seeking: 1_200_000, committed: 655_000, founded: 2022,
    team: [{ name: 'Rafael Costa', role: 'CEO' }, { name: 'Beatriz Lima', role: 'CTO' }],
    traction: [{ label: 'Fleets', value: '29' }, { label: 'Empty miles cut', value: '21.6%' }, { label: 'Trucks routed', value: '1,312' }],
    about: 'CargoMind matches return loads across small carriers so trucks drive full in both directions.' },
  { id: 'tutorly', name: 'Tutorly', tagline: 'Peer tutoring marketplace for university STEM courses.', sector: 'EdTech', stage: 'Pre-seed', city: 'Nairobi', region: 'Africa', seeking: 250_000, committed: 96_000, founded: 2024,
    team: [{ name: 'Amani Wanjiru', role: 'CEO' }, { name: 'Kofi Mensah', role: 'CTO' }],
    traction: [{ label: 'Campuses', value: '6' }, { label: 'Sessions booked', value: '3,207' }, { label: 'Tutor rating', value: '4.8' }],
    about: 'Tutorly lets top students tutor peers in courses they aced, with campus verified profiles and mobile money payouts.' },
  { id: 'signal-ai', name: 'Signal Labs', tagline: 'Turns support tickets into a weekly product priority list.', sector: 'AI', stage: 'Seed', city: 'Austin', region: 'North America', seeking: 2_000_000, committed: 1_480_000, founded: 2023,
    team: [{ name: 'Jordan Ellis', role: 'CEO' }, { name: 'Hana Sato', role: 'Chief Scientist' }],
    traction: [{ label: 'Teams', value: '142' }, { label: 'Tickets read', value: '2.3M' }, { label: 'ARR', value: '$486K' }],
    about: 'Signal Labs clusters customer feedback across tools and ranks themes by revenue at risk.' },
  { id: 'basket', name: 'Basket & Co', tagline: 'Group buying for neighborhood grocery orders.', sector: 'Commerce', stage: 'Series A', city: 'Mexico City', region: 'Latin America', seeking: 4_800_000, committed: 1_920_000, founded: 2021,
    team: [{ name: 'Valeria Ortiz', role: 'CEO' }, { name: 'Diego Navarro', role: 'COO' }],
    traction: [{ label: 'Neighborhoods', value: '318' }, { label: 'Orders per month', value: '52,700' }, { label: 'Gross margin', value: '23.4%' }],
    about: 'Basket & Co pools orders by building so families get wholesale prices with one weekly delivery.' },
  { id: 'gridwise', name: 'Gridwise', tagline: 'Software that shifts building energy use to cheaper hours.', sector: 'ClimateTech', stage: 'Series A', city: 'Copenhagen', region: 'Europe', seeking: 6_000_000, committed: 4_170_000, founded: 2020,
    team: [{ name: 'Freja Nielsen', role: 'CEO' }, { name: 'Oskar Lund', role: 'CTO' }],
    traction: [{ label: 'Buildings', value: '1,046' }, { label: 'Avg bill savings', value: '17.9%' }, { label: 'ARR', value: '$2.84M' }],
    about: 'Gridwise controls heating and cooling against live grid prices, lowering costs without touching comfort.' },
  { id: 'medisync', name: 'MediSync', tagline: 'Pharmacy stock sharing to stop medicine shortages.', sector: 'HealthTech', stage: 'Seed', city: 'Bengaluru', region: 'Asia', seeking: 900_000, committed: 287_000, founded: 2023,
    team: [{ name: 'Ananya Iyer', role: 'CEO' }, { name: 'Rohan Das', role: 'CTO' }],
    traction: [{ label: 'Pharmacies', value: '612' }, { label: 'Stockouts avoided', value: '9,830' }, { label: 'Cities', value: '4' }],
    about: 'MediSync lets nearby pharmacies trade surplus stock before it expires and before patients are turned away.' },
  { id: 'payroute', name: 'PayRoute', tagline: 'Cross border payroll for remote teams in emerging markets.', sector: 'FinTech', stage: 'Series B', city: 'Lagos', region: 'Africa', seeking: 12_500_000, committed: 8_640_000, founded: 2019,
    team: [{ name: 'Chidi Okafor', role: 'CEO' }, { name: 'Zainab Bello', role: 'CFO' }],
    traction: [{ label: 'Employers', value: '2,734' }, { label: 'Monthly volume', value: '$41.2M' }, { label: 'Countries', value: '23' }],
    about: 'PayRoute pays contractors in local currency within a day and handles tax documents for both sides.' },
  { id: 'shelfsense', name: 'ShelfSense', tagline: 'Camera based shelf audits for independent retailers.', sector: 'AI', stage: 'Pre-seed', city: 'London', region: 'Europe', seeking: 600_000, committed: 143_000, founded: 2024,
    team: [{ name: 'Oliver Grant', role: 'CEO' }, { name: 'Maya Chen', role: 'ML Lead' }],
    traction: [{ label: 'Stores piloting', value: '48' }, { label: 'Audit time saved', value: '6.5 hrs/wk' }, { label: 'Accuracy', value: '96.3%' }],
    about: 'ShelfSense uses a phone camera to spot gaps and pricing errors on shelves in seconds.' },
  { id: 'lastmile', name: 'Lastmile Kit', tagline: 'Locker networks for apartment parcel delivery.', sector: 'Logistics', stage: 'Seed', city: 'Seoul', region: 'Asia', seeking: 1_600_000, committed: 1_022_000, founded: 2022,
    team: [{ name: 'Ji-ho Park', role: 'CEO' }, { name: 'Seo-yeon Kim', role: 'COO' }],
    traction: [{ label: 'Buildings', value: '274' }, { label: 'Parcels per day', value: '11,460' }, { label: 'Failed deliveries cut', value: '38.1%' }],
    about: 'Lastmile Kit installs smart lockers in apartment lobbies and sells access to every courier in the city.' },
]

export const getStartup = (id: string) => startups.find((s) => s.id === id)

// Adds approved founder listings from the database to the sample list.
export async function loadListings() {
  const { data, error } = await supabase.from('startups').select('id,name,sector,stage,region,blurb,raising,founder').eq('approved', true).order('created_at')
  if (error || !data) return
  for (const r of data) {
    startups.push({
      id: 'live-' + r.id, name: r.name, tagline: r.blurb, sector: r.sector as Sector, stage: r.stage as Stage,
      city: r.region, region: r.region as Region, seeking: Number(r.raising) || 1, committed: 0,
      founded: new Date().getFullYear(), team: [{ name: r.founder || 'Founder', role: 'Founder' }], traction: [], about: r.blurb,
    })
  }
}
