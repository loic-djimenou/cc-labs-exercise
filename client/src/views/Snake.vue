<template>
  <div class="snake">
    <div class="page-header">
      <h2>Snake</h2>
      <p>A neon-purple snake slithering across the void, rendered entirely with inline SVG and CSS animation.</p>
    </div>

    <div class="card snake-card">
      <div class="stage" role="img" aria-label="An animated glowing purple snake slithering, blinking and flicking its tongue">
        <svg
          class="snake-svg"
          viewBox="0 0 300 260"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#e9d5ff" />
              <stop offset="28%" stop-color="#c084fc" />
              <stop offset="62%" stop-color="#9333ea" />
              <stop offset="100%" stop-color="#4c1d95" />
            </linearGradient>

            <radialGradient id="headGradient" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stop-color="#f5eaff" />
              <stop offset="45%" stop-color="#c084fc" />
              <stop offset="100%" stop-color="#6b21a8" />
            </radialGradient>

            <radialGradient id="auraGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#a855f7" stop-opacity="0.5" />
              <stop offset="70%" stop-color="#7e22ce" stop-opacity="0.14" />
              <stop offset="100%" stop-color="#7e22ce" stop-opacity="0" />
            </radialGradient>

            <radialGradient id="shadowGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#000000" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#000000" stop-opacity="0" />
            </radialGradient>

            <filter id="neonGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <!-- ambient pulsing aura behind the snake -->
          <circle class="aura" cx="150" cy="135" r="105" fill="url(#auraGradient)" />

          <!-- soft moving shadow on the floor -->
          <ellipse class="floor-shadow" cx="150" cy="246" rx="66" ry="11" fill="url(#shadowGradient)" />

          <g class="snake-rig" filter="url(#neonGlow)">
            <!-- tail tip, whips slightly faster than the body -->
            <g class="tail-tip">
              <circle cx="150" cy="230" r="3.4" fill="url(#bodyGradient)" />
            </g>

            <!-- body: travelling sine wave, each segment shares one keyframe with an incremental delay -->
            <g
              v-for="seg in bodySegments"
              :key="seg.id"
              class="segment"
              :style="seg.style"
            >
              <circle :cx="seg.cx" :cy="seg.cy" :r="seg.r" fill="url(#bodyGradient)" />
              <path v-if="seg.diamond" :d="diamondPath(seg)" class="scale-mark" />
            </g>

            <!-- head: one composed motion keyframe, never split across animations -->
            <g class="head-group">
              <circle cx="150" cy="34" r="27" fill="url(#headGradient)" />
              <path d="M150 15 L162 34 L150 53 L138 34 Z" class="head-marking" />

              <g class="eye left-eye">
                <ellipse cx="140" cy="26" rx="5.2" ry="6" fill="#f5eaff" />
                <ellipse cx="139.4" cy="27" rx="1.6" ry="4.4" fill="#0f172a" />
              </g>
              <g class="eye right-eye">
                <ellipse cx="160" cy="26" rx="5.2" ry="6" fill="#f5eaff" />
                <ellipse cx="160.6" cy="27" rx="1.6" ry="4.4" fill="#0f172a" />
              </g>

              <path
                class="tongue"
                d="M150 58 L150 72 M150 72 L144 80 M150 72 L156 80"
                stroke="#f43f5e"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const WAVE_DURATION = 1.8
const SEGMENT_COUNT = 16

const diamondPath = (seg) => {
  const s = Math.max(seg.r * 0.62, 2.2)
  const { cx, cy } = seg
  return `M${cx} ${cy - s} L${cx + s} ${cy} L${cx} ${cy + s} L${cx - s} ${cy} Z`
}

const bodySegments = computed(() => {
  const segs = []
  for (let i = 0; i < SEGMENT_COUNT; i++) {
    const t = (i + 1) / SEGMENT_COUNT // 0 (near head) .. 1 (tail tip)
    const cy = Number((55 + t * 172).toFixed(1))
    const r = Number((6 + 20 * Math.pow(1 - t, 1.4)).toFixed(2))
    const amp = Number((5 + 13 * t).toFixed(2))
    const delay = Number((-(t * WAVE_DURATION)).toFixed(3))

    segs.push({
      id: i,
      cx: 150,
      cy,
      r,
      diamond: i % 2 === 0 && r > 7,
      style: {
        '--amp': `${amp}px`,
        animationDuration: `${WAVE_DURATION}s`,
        animationDelay: `${delay}s`,
        transformOrigin: `150px ${cy}px`
      }
    })
  }
  return segs
})
</script>

<style scoped>
.snake-card {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 460px;
  background: radial-gradient(circle at 50% 35%, #1e1033 0%, #120a24 55%, #0a0614 100%);
  border-color: #0f172a;
}

.stage {
  width: 100%;
  max-width: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.snake-svg {
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 0 18px rgba(168, 85, 247, 0.45));
}

/* ambient aura: transform + opacity only */
.aura {
  transform-origin: 150px 135px;
  animation: auraPulse 3.6s ease-in-out infinite;
}

@keyframes auraPulse {
  0%, 100% {
    transform: scale(0.92);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.08);
    opacity: 0.95;
  }
}

.floor-shadow {
  transform-origin: 150px 246px;
  animation: shadowBreathe 1.8s ease-in-out infinite;
}

@keyframes shadowBreathe {
  0%, 100% {
    transform: scaleX(1);
    opacity: 0.55;
  }
  50% {
    transform: scaleX(0.82);
    opacity: 0.75;
  }
}

/* body segments: single keyframe per element, staggered delay creates a travelling wave */
.segment {
  animation-name: slither;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

@keyframes slither {
  0% { transform: translateX(calc(-1 * var(--amp, 8px))); }
  50% { transform: translateX(var(--amp, 8px)); }
  100% { transform: translateX(calc(-1 * var(--amp, 8px))); }
}

.scale-mark {
  fill: #4c1d95;
  opacity: 0.45;
}

.tail-tip {
  transform-origin: 150px 230px;
  animation: tailWhip 1.2s ease-in-out infinite;
}

@keyframes tailWhip {
  0% { transform: translateX(-16px) rotate(-10deg); }
  50% { transform: translateX(16px) rotate(10deg); }
  100% { transform: translateX(-16px) rotate(-10deg); }
}

/* head: one keyframe owns the whole transform (sway + bob + tilt composed together) */
.head-group {
  transform-origin: 150px 110px;
  animation: headMotion 1.8s ease-in-out infinite;
}

@keyframes headMotion {
  0% { transform: translate(-9px, 0px) rotate(-5deg); }
  25% { transform: translate(0px, -6px) rotate(0deg); }
  50% { transform: translate(9px, 0px) rotate(5deg); }
  75% { transform: translate(0px, -6px) rotate(0deg); }
  100% { transform: translate(-9px, 0px) rotate(-5deg); }
}

.head-marking {
  fill: #7e22ce;
  opacity: 0.55;
}

.eye {
  transform-origin: center;
  animation: blink 4.4s ease-in-out infinite;
}

.right-eye {
  animation-delay: 0.05s;
}

@keyframes blink {
  0%, 92%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.08); }
}

.tongue {
  transform-origin: 150px 58px;
  animation: tongueFlick 2.3s ease-in-out infinite;
}

@keyframes tongueFlick {
  0%, 55%, 100% {
    transform: scaleY(0.15);
    opacity: 0;
  }
  62% {
    transform: scaleY(1);
    opacity: 1;
  }
  70% {
    transform: scaleY(0.85);
    opacity: 1;
  }
  78% {
    transform: scaleY(1);
    opacity: 1;
  }
  86% {
    transform: scaleY(0.15);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .aura,
  .floor-shadow,
  .segment,
  .tail-tip,
  .head-group,
  .eye,
  .tongue {
    animation: none;
  }
}
</style>
