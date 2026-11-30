<script setup lang="ts">
import JoinActions from '@/components/Join/JoinActions.vue'
import ProseDocument from '@/components/Shared/ProseDocument.vue'
import { getJoinGuide } from '@/services/joinGuideService'

const guide = getJoinGuide()
</script>

<template>
  <ProseDocument :title="guide.title">
    <component :is="guide.body" />
    <template #actions>
      <JoinActions />
    </template>
  </ProseDocument>
</template>
