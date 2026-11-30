export interface CrewMember {
  callsign: string
  // Public display name from vAMSYS; null when missing or unreadable.
  name: string | null
}

export interface CrewGroup {
  // Unique on the page, so it doubles as the heading id that names the group's list.
  id: string
  // Staff Team, then the vAMSYS rank names.
  label: string
  members: CrewMember[]
}

export type CrewState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; groups: CrewGroup[] }
