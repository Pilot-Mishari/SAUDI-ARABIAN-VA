<script setup lang="ts">
import EventList from '@/components/Events/EventList.vue'
import { useEvents } from '@/composables/useEvents'

const events = useEvents()
</script>

<template>
  <EventList :state="events" />
</template>
