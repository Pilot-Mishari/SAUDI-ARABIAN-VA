<script setup lang="ts">
import type { CrewGroup } from '@/types/crew'
import CrewMemberRow from '@/components/Crew/CrewMemberRow.vue'
import EyebrowLabel from '@/components/Shared/EyebrowLabel.vue'

defineProps<{ group: CrewGroup }>()
</script>

<template>
  <div class="crew-group">
    <EyebrowLabel as="h2" :id="group.id" tone="green" caps class="crew-group__label">
      {{ group.label }}
    </EyebrowLabel>
    <!-- Callsigns are unique within the airline in vAMSYS so they key the rows. -->
    <ul class="crew-group__list" :aria-labelledby="group.id">
      <CrewMemberRow v-for="member in group.members" :key="member.callsign" :member="member" />
    </ul>
  </div>
</template>

<style scoped>
.crew-group + .crew-group {
  margin-top: 2rem;
}

.crew-group__label {
  margin: 0 0 0.5rem;
}

/* Rows run left to right so callsign order reads across each line. */
.crew-group__list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 36rem) {
  .crew-group__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 56rem) {
  .crew-group__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
