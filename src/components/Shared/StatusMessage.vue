<script setup lang="ts">
defineProps<{ message: string; centred?: boolean }>()
</script>

<template>
  <p class="status-message" :class="{ 'status-message--centred': centred }" role="status">
    {{ message }}
  </p>
</template>

<style scoped>
.status-message {
  margin: 0;
  color: var(--color-text-muted);
}

.status-message--centred {
  text-align: center;
}
</style>
