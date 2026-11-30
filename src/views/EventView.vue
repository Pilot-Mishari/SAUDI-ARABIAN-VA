<script setup lang="ts">
import EventDetail from '@/components/Events/EventDetail.vue'
import { useEvents } from '@/composables/useEvents'

defineProps<{ slug: string }>()

const events = useEvents()
</script>

<template>
  <EventDetail :state="events" :slug="slug" />
</template>
