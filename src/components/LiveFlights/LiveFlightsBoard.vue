<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { LiveFlight, LiveFlightsState } from '@/types/liveFlights'
import type { RecentFlightsState } from '@/types/recentFlights'
import SplitFlapText from '@/components/LiveFlights/SplitFlapText.vue'
import { formatUtcTime } from '@/services/liveFlightService'
import { cityFor } from '@/services/networkService'

const props = defineProps<{ state: LiveFlightsState; recent: RecentFlightsState }>()

type BoardMode = 'departure' | 'arrival'

interface BoardRow {
  id: string
  time: string | null
  callsign: string | null
  departure: string
  arrival: string
  aircraft: string | null
  status: string
}

// Every column keeps a fixed number of tiles, so a short value never moves the columns beside it.
const TIME_LENGTH = 5
const CALLSIGN_LENGTH = 8
// Fits the longest city name in the network ("Washington, D.C.").
const PLACE_LENGTH = 16
const AIRCRAFT_LENGTH = 15
// Fits GATE OPEN and the other statuses.
const STATUS_LENGTH = 9

// The board stays a glanceable height: five horizontal records at a time.
const MAX_ROWS = 5

// The header turns on its own clock, independent of how often the flight data is polled.
const SWITCH_MS = 5_000

const mode = ref<BoardMode>('departure')
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    mode.value = mode.value === 'departure' ? 'arrival' : 'departure'
  }, SWITCH_MS)
})

onBeforeUnmount(() => clearInterval(timer))

// Board callsigns always start SV; the number comes from the flight's own callsign.
function boardCallsign(callsign: string | null): string | null {
  if (callsign === null) return null
  const number = callsign.match(/\d+/)?.[0]
  return number ? `SV${number}` : callsign
}

// A booked flight that has not started boarding still needs a status. Check-in is open until the
// last hour before departure, when the gate opens; a real vAMSYS status always wins over this.
function groundStatus(scheduledDeparture: string | null): string {
  if (scheduledDeparture === null) return 'CHECK-IN'
  const minutes = (Date.parse(scheduledDeparture) - Date.now()) / 60_000
  return Number.isFinite(minutes) && minutes <= 60 ? 'GATE OPEN' : 'CHECK-IN'
}

// Manufacturer and model only; marketing names and variant notes are dropped for the board.
function shortAircraft(value: string | null): string | null {
  if (value === null) return null
  const [manufacturer, model] = value
    .replace(/\(.*?\)/g, ' ')
    .trim()
    .split(/\s+/)
  return [manufacturer, model].filter(Boolean).join(' ') || null
}

const recentFlights = computed(() => (props.recent.status === 'ready' ? props.recent.flights : []))

const rows = computed<BoardRow[]>(() => {
  const live = props.state.status === 'ready' ? props.state.flights : []
  const liveCallsigns = new Set(live.map((flight) => flight.callsign))

  const liveRows: BoardRow[] = live.map((flight: LiveFlight) => ({
    id: `live-${flight.id}`,
    time: flight.scheduledDeparture === null ? null : formatUtcTime(flight.scheduledDeparture),
    callsign: flight.callsign,
    departure: cityFor({ icao: flight.departure.identifier, name: flight.departure.name }),
    arrival: cityFor({ icao: flight.arrival.identifier, name: flight.arrival.name }),
    aircraft: shortAircraft(flight.aircraft.type ?? flight.aircraft.name),
    status: flight.status ?? groundStatus(flight.scheduledDeparture),
  }))

  // Landed flights from the last few days stay on the board as arrived rows.
  const pastRows: BoardRow[] = recentFlights.value
    .map((flight): BoardRow => {
      const callsign = boardCallsign(flight.callsign)
      return {
        id: `past-${flight.id}`,
        time: flight.departed.label,
        callsign,
        departure: flight.departure.city,
        arrival: flight.arrival.city,
        aircraft: shortAircraft(flight.aircraft),
        status: 'ARRIVED',
      }
    })
    // A flight that has just filed its PIREP can still be in the live list for a moment.
    .filter((row) => row.callsign === null || !liveCallsigns.has(row.callsign))

  return [...liveRows, ...pastRows].slice(0, MAX_ROWS)
})

const heading = computed(() => (mode.value === 'departure' ? 'DEPARTURE' : 'ARRIVAL'))

function cityOf(row: BoardRow): string {
  return mode.value === 'departure' ? row.departure : row.arrival
}

const liveLoading = computed(() => props.state.status === 'loading')
const unavailable = computed(
  () => props.state.status === 'error' && props.recent.status !== 'ready',
)
</script>

<template>
  <section class="live-board" aria-labelledby="live-board-heading">
    <h3 id="live-board-heading" class="live-board__title">Live flights</h3>

    <p v-if="liveLoading && rows.length === 0" class="live-board__message" role="status">
      Loading live flights…
    </p>
    <p v-else-if="unavailable && rows.length === 0" class="live-board__message" role="status">
      Live flights are unavailable right now.
    </p>
    <p v-else-if="rows.length === 0" class="live-board__message" role="status">
      No flights are on the board right now.
    </p>
    <table v-else class="live-board__table">
      <thead>
        <tr>
          <th scope="col">
            <SplitFlapText text="TIME" :length="TIME_LENGTH" :animated="false" />
          </th>
          <th scope="col">
            <SplitFlapText text="CALLSIGN" :length="CALLSIGN_LENGTH" :animated="false" />
          </th>
          <th scope="col" class="live-board__place">
            <SplitFlapText :text="heading" :length="PLACE_LENGTH" />
          </th>
          <th scope="col">
            <SplitFlapText text="AIRCRAFT" :length="AIRCRAFT_LENGTH" :animated="false" />
          </th>
          <th scope="col">
            <SplitFlapText text="STATUS" :length="STATUS_LENGTH" :animated="false" />
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td><SplitFlapText :text="row.time ?? ''" :length="TIME_LENGTH" /></td>
          <td>
            <SplitFlapText :text="row.callsign ?? ''" :length="CALLSIGN_LENGTH" :animated="false" />
          </td>
          <td><SplitFlapText :text="cityOf(row)" :length="PLACE_LENGTH" /></td>
          <td><SplitFlapText :text="row.aircraft ?? ''" :length="AIRCRAFT_LENGTH" /></td>
          <td><SplitFlapText :text="row.status" :length="STATUS_LENGTH" /></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
/* Full-width black board; no card or scroll box around it. */
.live-board {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: clamp(0.9rem, 1.5vw, 1.5rem);
  background: #050505;
  color: #f4f4f4;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
}

.live-board__title {
  margin: 0 0 1rem;
  color: #f4f4f4;
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.live-board__message {
  margin: 0;
  padding: 1rem 0.25rem;
  color: rgb(244 244 244 / 0.7);
  text-align: center;
}

.live-board__table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.live-board__table th {
  padding: 0.4rem;
  border-bottom: 1px solid #2c2c2c;
  background: #0b0b0b;
  text-align: start;
  white-space: nowrap;
}

.live-board__table th:first-child {
  border-radius: 0.375rem 0 0;
}

.live-board__table th:last-child {
  border-radius: 0 0.375rem 0 0;
}

.live-board__table td {
  padding: 0.35rem 0.4rem;
  border-bottom: 1px solid #1a1a1a;
  white-space: nowrap;
}

.live-board__table tbody tr:last-child td {
  border-bottom: 0;
}
</style>
