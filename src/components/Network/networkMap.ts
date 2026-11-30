import coastlineData from '@/data/coastlines.json'
import type { GeoPoint, NetworkMapData } from '@/types/network'

// Natural Earth 1:110m coastlines as flat [lon, lat, lon, lat, …] runs.
const coastlines: number[][] = coastlineData

// Centred just west and south of the hubs, so whichever way the card crops the map the network
// fans out from right of centre and clear of the figures along the bottom.
const FRAME = { west: -145, east: 205, north: 75, south: -45 }
// Arcs bow by this share of their length so short and long legs read alike.
const ARC_LIFT = 0.22

export const MAP_WIDTH = FRAME.east - FRAME.west
export const MAP_HEIGHT = FRAME.north - FRAME.south

export interface MapPoint {
  x: number
  y: number
}

export interface MapMarker extends MapPoint {
  id: string
  hub: boolean
}

export interface MapArc {
  id: string
  d: string
}

export interface MapLayers {
  coastline: string
  arcs: MapArc[]
  markers: MapMarker[]
}

// Two decimals keep the path strings short without visible loss.
const round = (n: number) => Math.round(n * 100) / 100

function project({ latitude, longitude }: GeoPoint): MapPoint {
  return { x: round(longitude - FRAME.west), y: round(FRAME.north - latitude) }
}

function buildCoastline(): string {
  let d = ''
  for (const run of coastlines) {
    for (let i = 0; i + 1 < run.length; i += 2) {
      const { x, y } = project({ longitude: run[i]!, latitude: run[i + 1]! })
      // Restarts where a run crosses the antimeridian so it never streaks across the map.
      const jump = i > 0 && Math.abs(run[i]! - run[i - 2]!) > 180
      d += `${i === 0 || jump ? 'M' : 'L'}${x} ${y}`
    }
  }
  return d
}

function arcPath(from: GeoPoint, to: GeoPoint): string {
  const a = project(from)
  const b = project(to)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.hypot(dx, dy)
  // Normal flipped to point up the map, so every arc bows northward.
  const flip = dx < 0 ? -1 : 1
  const cx = round((a.x + b.x) / 2 + flip * dy * ARC_LIFT)
  const cy = round((a.y + b.y) / 2 - flip * dx * ARC_LIFT)
  return length ? `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}` : `M${a.x} ${a.y}`
}

const coastline = buildCoastline()

export function buildMapLayers(data: NetworkMapData): MapLayers {
  return {
    coastline,
    arcs: data.arcs.map((arc) => ({ id: arc.id, d: arcPath(arc.from, arc.to) })),
    markers: data.markers.map((marker) => ({ id: marker.id, hub: marker.hub, ...project(marker) })),
  }
}
