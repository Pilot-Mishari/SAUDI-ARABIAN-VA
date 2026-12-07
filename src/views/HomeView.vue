<script setup lang="ts">
import HeroSection from '@/components/Hero/HeroSection.vue'
import PrivacyNotice from '@/components/Layout/PrivacyNotice.vue'
import AboutSection from '@/components/About/AboutSection.vue'
import CrewPanel from '@/components/Crew/CrewPanel.vue'
import EventsCard from '@/components/Events/EventsCard.vue'
import FleetCard from '@/components/Fleet/FleetCard.vue'
import LiveFlightsWidget from '@/components/LiveFlights/LiveFlightsWidget.vue'
import NetworkCard from '@/components/Network/NetworkCard.vue'
import PartnersBand from '@/components/Partners/PartnersBand.vue'
import { partners } from '@/data/partners'
import { getHubCities } from '@/services/networkService'
import { useAirlineStats } from '@/composables/useAirlineStats'
import { useCrew } from '@/composables/useCrew'
import { useCrewFigures } from '@/composables/useCrewFigures'
import { useEvents } from '@/composables/useEvents'
import { useFleet } from '@/composables/useFleet'
import { useLiveFlights } from '@/composables/useLiveFlights'
import { useNetwork } from '@/composables/useNetwork'
import { useNetworkStats } from '@/composables/useNetworkStats'
import { usePrivacyNotice } from '@/composables/usePrivacyNotice'
import { useRecentFlights } from '@/composables/useRecentFlights'

const network = useNetwork()
const fleet = useFleet()
const liveFlights = useLiveFlights()
const recentFlights = useRecentFlights()
const networkStats = useNetworkStats(network, fleet, liveFlights)
const airlineStats = useAirlineStats()
const crew = useCrew()
const crewFigures = useCrewFigures(airlineStats, crew)
const events = useEvents()
const hubCities = getHubCities()
const { visible: privacyVisible, dismiss: dismissPrivacy } = usePrivacyNotice()
</script>

<template>
  <HeroSection>
    <template #partners>
      <PartnersBand :partners="partners" />
    </template>
  </HeroSection>
  <PrivacyNotice :visible="privacyVisible" @dismiss="dismissPrivacy" />
  <AboutSection>
    <template #network>
      <NetworkCard :state="network" :stats="networkStats" :hubs="hubCities" />
    </template>
    <template #aside>
      <LiveFlightsWidget :state="liveFlights" :recent="recentFlights" />
    </template>
    <template #crew>
      <CrewPanel :figures="crewFigures" />
    </template>
    <template #events>
      <EventsCard :state="events" />
    </template>
    <template #fleet>
      <FleetCard :state="fleet" />
    </template>
  </AboutSection>
</template>
