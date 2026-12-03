<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

const props = withDefaults(defineProps<{ char: string; animated?: boolean; delay?: number }>(), {
  animated: true,
  delay: 0,
})

// The order a split-flap module turns through. Real modules only spin forward, so a
// change from A to X flips through every letter in between while A to B flips once.
const WHEEL = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
// One full turn of a half reads comfortably at this pace.
const SLOW_HALF_MS = 250
// Strings of turns blur past quickly, so a long change finishes before the next switch.
const FAST_HALF_MS = 45
// Far-apart characters skip some faces so the board never spins for seconds at a time.
const MAX_STEPS = 8
// A single turn needs one extra frame after both halves land before the leaves are removed.
const SETTLE_MS = 40

const display = ref(props.char)
const previous = ref(props.char)
const flipping = ref(false)
const flipKey = ref(0)
const halfMs = ref(SLOW_HALF_MS)

let startTimer: ReturnType<typeof setTimeout> | undefined
let stepTimer: ReturnType<typeof setInterval> | undefined
let settleTimer: ReturnType<typeof setTimeout> | undefined

function clearTimers() {
  clearTimeout(startTimer)
  clearInterval(stepTimer)
  clearTimeout(settleTimer)
}

// Every face from the current one up to the target, following the wheel forward.
function pathTo(from: string, to: string): string[] {
  const start = WHEEL.indexOf(from)
  const end = WHEEL.indexOf(to)
  if (start === -1 || end === -1) return [to]

  const steps: string[] = []
  let index = start
  do {
    index = (index + 1) % WHEEL.length
    steps.push(WHEEL.charAt(index))
  } while (index !== end)

  if (steps.length <= MAX_STEPS) return steps

  // Sample the wheel evenly when the distance is long: still more turns than a short
  // change, but bounded so a full departure board finishes promptly.
  const capped: string[] = []
  for (let step = 1; step <= MAX_STEPS; step += 1) {
    const face = steps[Math.round((step * steps.length) / MAX_STEPS) - 1]
    if (face !== undefined) capped.push(face)
  }
  return capped
}

// A tile only turns when its own value changes: unchanged characters keep their face still.
watch(
  () => props.char,
  (next) => {
    clearTimers()
    if (next === display.value) {
      flipping.value = false
      return
    }
    if (!props.animated) {
      display.value = next
      flipping.value = false
      return
    }

    const path = pathTo(display.value, next)
    const first = path[0]
    if (first === undefined) return
    halfMs.value = path.length > 1 ? FAST_HALF_MS : SLOW_HALF_MS
    const stepMs = halfMs.value * 2

    startTimer = setTimeout(() => {
      flipping.value = true
      previous.value = display.value
      display.value = first
      flipKey.value += 1

      if (path.length === 1) {
        settleTimer = setTimeout(() => {
          flipping.value = false
        }, stepMs + SETTLE_MS)
        return
      }

      let cursor = 1
      stepTimer = setInterval(() => {
        if (cursor >= path.length) {
          clearInterval(stepTimer)
          settleTimer = setTimeout(() => {
            flipping.value = false
          }, stepMs + SETTLE_MS)
          return
        }
        const step = path[cursor]
        if (step !== undefined) {
          previous.value = display.value
          display.value = step
          flipKey.value += 1
        }
        cursor += 1
      }, stepMs)
    }, props.delay)
  },
)

onBeforeUnmount(clearTimers)
</script>

<template>
  <span class="flap-char" :style="{ '--flap-half': `${halfMs}ms` }">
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
  --flap-face: color-mix(
    in srgb,
    var(--surface-card-tint, #00401e) 55%,
    var(--color-midnight-blue)
  );

  color: var(--color-sand);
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
  border: 1px solid var(--color-line);
}

.flap-char__half--top,
.flap-char__leaf--top {
  top: 0;
  border-bottom: 0;
  border-radius: 3px 3px 0 0;
  background: var(--flap-face);
}

.flap-char__half--bottom,
.flap-char__leaf--bottom {
  bottom: 0;
  border-top: 0;
  border-radius: 0 0 3px 3px;
  background: var(--flap-face);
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
  animation: flap-down var(--flap-half, 250ms) ease-in forwards;
}

.flap-char__leaf--bottom {
  transform-origin: 50% 0%;
  transform: rotateX(90deg);
  animation: flap-up var(--flap-half, 250ms) ease-out forwards;
  animation-delay: var(--flap-half, 250ms);
}

/* The seam between the two leaves reads as the split every real tile has. */
.flap-char::after {
  position: absolute;
  top: calc(50% - 0.5px);
  right: 0;
  left: 0;
  z-index: 3;
  height: 1px;
  background: color-mix(in srgb, var(--color-sand) 12%, transparent);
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
