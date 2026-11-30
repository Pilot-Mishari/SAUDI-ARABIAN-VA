<script setup lang="ts">
import VisuallyHidden from '@/components/Shared/VisuallyHidden.vue'

withDefaults(defineProps<{ from: string; to: string; separator?: '→' | '–' }>(), {
  separator: '→',
})
</script>

<template>
  <!-- The separator is decorative; screen readers hear "WSSS to OEJN". -->
  <span class="route-pair">
    {{ from }}<span class="route-pair__separator" aria-hidden="true">{{ separator }}</span
    ><VisuallyHidden> to </VisuallyHidden>{{ to }}
  </span>
</template>

<style scoped>
.route-pair__separator {
  margin-inline: 0.4em;
}
</style>
