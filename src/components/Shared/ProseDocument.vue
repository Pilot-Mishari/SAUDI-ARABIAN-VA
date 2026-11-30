<script setup lang="ts">
defineProps<{ title: string; updated?: { datetime: string; label: string } }>()
</script>

<template>
  <article class="prose-document" aria-labelledby="prose-document-heading">
    <header class="prose-document__header">
      <h1 id="prose-document-heading" class="prose-document__title">{{ title }}</h1>
      <p v-if="updated" class="prose-document__updated">
        Last updated <time :datetime="updated.datetime">{{ updated.label }}</time>
      </p>
    </header>
    <div class="prose-document__body">
      <slot />
    </div>
    <slot name="actions" />
  </article>
</template>

<style scoped>
/* A capped line length keeps long copy readable. */
.prose-document {
  max-width: 45rem;
  margin: 0 auto;
  padding: 3rem 0.75rem;
}

/* A grid keeps the date line's margin from collapsing into the header's. */
.prose-document__header {
  display: grid;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.prose-document__title {
  margin: 0;
}

.prose-document__updated {
  margin: 0 0 0.5rem;
  color: var(--color-text-muted);
}

/* Markdown output carries no scope id so its elements are styled through :deep. */
.prose-document__body :deep(h2) {
  margin: 2rem 0 0.75rem;
}

.prose-document__body :deep(h2:first-child) {
  margin-top: 0;
}

.prose-document__body :deep(p),
.prose-document__body :deep(ul),
.prose-document__body :deep(ol) {
  margin: 0 0 0.75rem;
  line-height: 1.6;
}

.prose-document__body :deep(a) {
  color: var(--color-text);
}
</style>
