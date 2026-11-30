<script setup lang="ts">
import type { CrewMember } from '@/types/crew'

defineProps<{ member: CrewMember }>()
</script>

<template>
  <!-- The group heading carries the rank, so each row needs only the pilot. With no public name
       the callsign stands in, so it is not repeated beneath. -->
  <li class="crew-member">
    <p class="crew-member__name">{{ member.name ?? member.callsign }}</p>
    <p v-if="member.name" class="crew-member__callsign">{{ member.callsign }}</p>
  </li>
</template>

<style scoped>
/* The zero minimum lets a long name wrap rather than widen the column. */
.crew-member {
  min-width: 0;
  padding-block: 0.7rem;
  border-top: 1px solid var(--color-line);
}

.crew-member__name {
  margin: 0;
  color: var(--color-text);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.crew-member__callsign {
  margin: 0.2rem 0 0;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}
</style>
