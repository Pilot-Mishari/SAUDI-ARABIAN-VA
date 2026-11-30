<script setup lang="ts">
import ProseDocument from '@/components/Shared/ProseDocument.vue'
import { getPrivacyPolicy } from '@/services/legalService'

const policy = getPrivacyPolicy()
const updated = { datetime: policy.lastUpdated, label: policy.lastUpdatedLabel }
</script>

<template>
  <ProseDocument :title="policy.title" :updated="updated">
    <component :is="policy.body" />
  </ProseDocument>
</template>
