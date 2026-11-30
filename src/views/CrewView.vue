<script setup lang="ts">
import CrewRoster from '@/components/Crew/CrewRoster.vue'
import { useCrew } from '@/composables/useCrew'

const crew = useCrew()
</script>

<template>
  <CrewRoster :state="crew" />
</template>
