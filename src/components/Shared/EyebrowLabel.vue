<script setup lang="ts">
// Margins and alignment stay with the caller since each one sits differently.
withDefaults(
  defineProps<{
    as: 'h2' | 'h3' | 'h4' | 'th' | 'time'
    tone?: 'muted' | 'green' | 'pale-green'
    caps?: boolean
  }>(),
  {
    tone: 'muted',
    caps: false,
  },
)
</script>

<template>
  <component
    :is="as"
    class="eyebrow-label"
    :class="[`eyebrow-label--${tone}`, { 'eyebrow-label--caps': caps }]"
  >
    <slot />
  </component>
</template>

<style scoped>
.eyebrow-label {
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.eyebrow-label--muted {
  color: var(--color-text-muted);
}

.eyebrow-label--green {
  color: var(--color-momentum-green);
}

/* Labels on the bare page take Futuristic Green as Momentum fails AA on Royal Green. */
.eyebrow-label--pale-green {
  color: var(--color-futuristic-green);
}

.eyebrow-label--caps {
  text-transform: uppercase;
}
</style>
