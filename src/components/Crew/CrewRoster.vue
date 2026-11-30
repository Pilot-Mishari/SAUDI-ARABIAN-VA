<script setup lang="ts">
import type { CrewState } from '@/types/crew'
import CrewGroupSection from '@/components/Crew/CrewGroupSection.vue'
import FeatureCard from '@/components/Shared/FeatureCard.vue'
import StatusMessage from '@/components/Shared/StatusMessage.vue'

defineProps<{ state: CrewState }>()
</script>

<template>
  <FeatureCard
    as="article"
    title="Our Crew"
    heading-id="crew-roster-heading"
    :level="1"
    class="crew-roster"
  >
    <StatusMessage v-if="state.status === 'loading'" message="Loading our crew…" centred />
    <StatusMessage
      v-else-if="state.status === 'error'"
      message="The crew list is unavailable right now."
      centred
    />
    <StatusMessage v-else-if="state.groups.length === 0" message="No crew to show yet." centred />
    <template v-else>
      <CrewGroupSection v-for="group in state.groups" :key="group.id" :group="group" />
    </template>
  </FeatureCard>
</template>

<style scoped>
.crew-roster {
  max-width: 72rem;
  margin: 3rem auto;
}
</style>
