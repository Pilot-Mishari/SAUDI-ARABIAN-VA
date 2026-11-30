<script setup lang="ts">
import type { Partner } from '@/types/partners'
import PartnerLogo from '@/components/Partners/PartnerLogo.vue'

defineProps<{ partners: Partner[] }>()
</script>

<template>
  <section class="partners-band" aria-labelledby="partners-label">
    <p id="partners-label" class="partners-band__label">Our airline partners</p>
    <ul class="partners-band__list">
      <li v-for="partner in partners" :key="partner.name">
        <PartnerLogo :partner="partner" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
/* Kept small so the logos carry the line. */
.partners-band__label {
  margin: 0 0 0.75rem;
  color: var(--color-text);
  font-size: 0.75rem;
  line-height: 1;
}

/* Logos cropped to their lettering so bottom alignment standardised. */
.partners-band__list {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
