<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

const props = withDefaults(defineProps<{ char: string; animated?: boolean; delay?: number }>(), {
  animated: true,
  delay: 0,
})

// Matches the keyframes below, so the temporary flaps are removed once they have landed.
const FLIP_MS = 540

const display = ref(props.char)
const previous = ref(props.char)
const flipping = ref(false)
const flipKey = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined

// A tile only turns when its own value changes: unchanged characters keep their face still.
watch(
  () => props.char,
  (next) => {
    if (next === display.value) return
    previous.value = display.value
    display.value = next
    if (!props.animated) return

    clearTimeout(timer)
    flipKey.value += 1
    flipping.value = true
    timer = setTimeout(() => {
      flipping.value = false
    }, FLIP_MS + props.delay)
  },
)

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span class="flap-char" :style="{ '--flap-delay': `${delay}ms` }">
    <span class="flap-char__half flap-char__half--top">
      <span class="flap-char__glyph">{{ display }}</span>
    </span>
    <span class="flap-char__half flap-char__half--bottom">
      <span class="flap-char__glyph">{{ flipping ? previous : display }}</span>
    </span>
    <template v-if="flipping">
      <span :key="`top-${flipKey}`" class="flap-char__leaf flap-char__leaf--top">
        <span class="flap-char__glyph">{{ previous }}</span>
      </span>
      <span :key="`bottom-${flipKey}`" class="flap-char__leaf flap-char__leaf--bottom">
        <span class="flap-char__glyph">{{ display }}</span>
      </span>
    </template>
  </span>
</template>

<style scoped>
/* One physical tile, split at the hinge so each half can turn on its own. */
.flap-char {
  position: relative;
  display: inline-block;
  flex: none;
  width: var(--flap-tile-width, 0.9rem);
  height: var(--flap-tile-height, 1.45rem);
  perspective: 240px;
  color: #f4f4f4;
  font-family: 'Cascadia Mono', Consolas, 'Roboto Mono', ui-monospace, monospace;
  font-size: var(--flap-font-size, 0.72rem);
  font-weight: 700;
  line-height: 1;
  user-select: none;
}

.flap-char__half,
.flap-char__leaf {
  position: absolute;
  left: 0;
  width: 100%;
  height: 50%;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid #333;
}

.flap-char__half--top,
.flap-char__leaf--top {
  top: 0;
  border-bottom: 0;
  border-radius: 3px 3px 0 0;
  background: #1c1c1c;
}

.flap-char__half--bottom,
.flap-char__leaf--bottom {
  bottom: 0;
  border-top: 0;
  border-radius: 0 0 3px 3px;
  background: #141414;
}

/* The glyph spans the full tile inside each clipped half, so the halves line up exactly. */
.flap-char__glyph {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: var(--flap-tile-height, 1.45rem);
  font: inherit;
  color: inherit;
}

.flap-char__half--bottom .flap-char__glyph,
.flap-char__leaf--bottom .flap-char__glyph {
  top: auto;
  bottom: 0;
}

.flap-char__leaf {
  z-index: 2;
  backface-visibility: hidden;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.5);
}

.flap-char__leaf--top {
  transform-origin: 50% 100%;
  animation: flap-down 250ms ease-in forwards;
  animation-delay: var(--flap-delay, 0ms);
}

.flap-char__leaf--bottom {
  transform-origin: 50% 0%;
  transform: rotateX(90deg);
  animation: flap-up 250ms ease-out forwards;
  animation-delay: calc(var(--flap-delay, 0ms) + 250ms);
}

/* The seam between the two leaves reads as the split every real tile has. */
.flap-char::after {
  position: absolute;
  top: calc(50% - 0.5px);
  right: 0;
  left: 0;
  z-index: 3;
  height: 1px;
  background: rgb(255 255 255 / 0.12);
  content: '';
}

@keyframes flap-down {
  from {
    transform: rotateX(0deg);
  }

  to {
    transform: rotateX(-90deg);
  }
}

@keyframes flap-up {
  from {
    transform: rotateX(90deg);
  }

  to {
    transform: rotateX(0deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flap-char__leaf {
    display: none;
  }
}
</style>
