import * as z from 'zod/mini'
import cityData from '@/data/airport-cities.json'
import hubData from '@/data/hubs.json'
import regionData from '@/data/icao-regions.json'
import type { Hub, NetworkArc, NetworkDestination, NetworkSummary } from '@/types/network'
import type { Airport, RouteNetwork } from '@/types/routes'

const ENDPOINT = '/api/routes'

const IcaoSchema = z.string().check(z.regex(/^[A-Z0-9]{4}$/))

const ResponseSchema = z.strictObject({
  airports: z.array(
    z.strictObject({
      icao: IcaoSchema,
      iata: z.nullable(z.string().check(z.regex(/^[A-Z0-9]{3}$/))),
      name: z.nullable(z.string().check(z.minLength(1), z.maxLength(120))),
      latitude: z.number().check(z.gte(-90), z.lte(90)),
      longitude: z.number().check(z.gte(-180), z.lte(180)),
    }),
  ),
  routes: z.array(z.strictObject({ departure: IcaoSchema, arrival: IcaoSchema })),
})

const hubs: Hub[] = hubData
const hubIcaos = new Set(hubs.map((hub) => hub.icao))
const cityNames: Record<string, string> = cityData
const prefixes: Record<string, { country: string }> = regionData.prefixes
const collator = new Intl.Collator('en-GB')
const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' })

// Most ICAO regions are two letters; the US, Canada, Australia and China use one.
function countryFor(icao: string): string | undefined {
  return (prefixes[icao.slice(0, 2)] ?? prefixes[icao.slice(0, 1)])?.country
}

// Airports new to vAMSYS may not have a city yet, so the airport name or code stands in.
export function cityFor(airport: Pick<Airport, 'icao' | 'name'>): string {
  return cityNames[airport.icao] ?? airport.name ?? airport.icao
}

function cityKey(airport: Airport): string {
  return `${countryFor(airport.icao) ?? ''}|${cityFor(airport)}`
}

// Hub cities are home, not destinations.
function awayAirports(airports: Airport[]): Airport[] {
  const home = new Set(airports.filter((a) => hubIcaos.has(a.icao)).map(cityKey))
  return airports.filter((airport) => !home.has(cityKey(airport)))
}

// A city with two airports counts once.
function buildDestinations(airports: Airport[]): NetworkDestination[] {
  const cities = new Map<string, NetworkDestination>()
  for (const airport of airports) {
    const key = cityKey(airport)
    const code = airport.iata ?? airport.icao
    const city = cities.get(key)
    if (city) city.codes.push(code)
    else cities.set(key, { id: airport.icao, city: cityFor(airport), codes: [code] })
  }
  return [...cities.values()]
}

// An ICAO prefix missing from the region table is left out rather than guessed.
function countCountries(airports: Airport[]): number {
  return new Set(airports.map((airport) => countryFor(airport.icao)).filter(Boolean)).size
}

// Arcs only leave the hubs; one per airport pair whichever way it is flown.
function buildArcs(network: RouteNetwork): NetworkArc[] {
  const airports = new Map(network.airports.map((a) => [a.icao, a]))
  const arcs = new Map<string, NetworkArc>()

  for (const { departure, arrival } of network.routes) {
    const [hub, other] = hubIcaos.has(departure) ? [departure, arrival] : [arrival, departure]
    if (!hubIcaos.has(hub)) continue
    const id = [hub, other].sort().join('-')
    const from = airports.get(hub)
    const to = airports.get(other)
    if (arcs.has(id) || !from || !to) continue
    arcs.set(id, {
      id,
      from: { latitude: from.latitude, longitude: from.longitude },
      to: { latitude: to.latitude, longitude: to.longitude },
    })
  }

  return [...arcs.values()]
}

// Shuffled per visit so the ticker never opens on the same alphabetical run.
function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const held = out[i]!
    out[i] = out[j]!
    out[j] = held
  }
  return out
}

function summarise(network: RouteNetwork): NetworkSummary {
  const away = awayAirports(network.airports)
  const destinations = buildDestinations(away)
  return {
    destinationCount: destinations.length,
    countryCount: countCountries(away),
    routeCount: network.routes.length,
    destinations: shuffle(destinations),
    map: {
      markers: network.airports.map((airport) => ({
        id: airport.icao,
        hub: hubIcaos.has(airport.icao),
        latitude: airport.latitude,
        longitude: airport.longitude,
      })),
      arcs: buildArcs(network),
    },
  }
}

// Hand-written, so the hubs show before the network loads and even when it cannot.
export function getHubCities(): string {
  return listFormat.format(hubs.map((hub) => hub.city).sort(collator.compare))
}

export async function fetchNetwork(signal: AbortSignal): Promise<NetworkSummary> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' }, signal })
  if (!res.ok) throw new Error(`Routes request failed with HTTP ${res.status}`)

  const result = ResponseSchema.safeParse(await res.json())
  if (!result.success) throw new Error('Routes response failed validation')

  return summarise(result.data)
}
