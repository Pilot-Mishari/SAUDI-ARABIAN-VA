export type AircraftRole = 'passenger' | 'cargo'

export interface AircraftType {
  name: string
  count: number
}

export interface FleetGroup {
  role: AircraftRole
  label: string
  aircraft: AircraftType[]
}

export interface Fleet {
  groups: FleetGroup[]
  // Aircraft in service across every group.
  total: number
}

export type FleetState = { status: 'loading' } | { status: 'error' } | ({ status: 'ready' } & Fleet)
