<script setup>
import { computed } from 'vue';

const props = defineProps({
  alg: {
    type: Object,
    required: true,
  },
  size: {
    type: Number,
    default: 84,
  },
});

const YELLOW = '#FACC15';
const WHITE = '#F8FAFC';
const DARK = '#334155';
const STROKE = '#0F172A';
const BAR_COLOR = '#38BDF8';
const HL_COLOR = '#F97316';

const visual = computed(
  () =>
    props.alg.visual || {
      type: 'oll',
      top: '.Y.YYY.Y.',
      sides: { U: [0, 0, 0], R: [0, 0, 0], D: [0, 0, 0], L: [0, 0, 0] },
    },
);

const markerId = computed(() => `arrow-${props.alg.id}-${props.size}`);

// 3x3 cells for OLL / PLL
const topCells = computed(() => {
  const topStr = (visual.value.top || '....Y....').padEnd(9, '.');
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const ch = topStr[idx];
      let fill = DARK;
      if (visual.value.type === 'pll') {
        fill = YELLOW;
      } else if (ch === 'Y') {
        fill = YELLOW;
      } else if (ch === 'W') {
        fill = WHITE;
      }
      cells.push({
        idx,
        x: 18 + c * 22,
        y: 18 + r * 22,
        fill,
      });
    }
  }
  return cells;
});

const ollSideBars = computed(() => {
  const sides = visual.value.sides || { U: [0, 0, 0], R: [0, 0, 0], D: [0, 0, 0], L: [0, 0, 0] };
  const bars = [];
  for (let i = 0; i < 3; i++) {
    const uOn = Boolean(sides.U?.[i]);
    const dOn = Boolean(sides.D?.[i]);
    const lOn = Boolean(sides.L?.[i]);
    const rOn = Boolean(sides.R?.[i]);

    bars.push(
      { key: `u-${i}`, x: 18 + i * 22, y: 8, w: 20, h: 6, fill: uOn ? YELLOW : DARK, opacity: uOn ? 1 : 0.45 },
      { key: `d-${i}`, x: 18 + i * 22, y: 86, w: 20, h: 6, fill: dOn ? YELLOW : DARK, opacity: dOn ? 1 : 0.45 },
      { key: `l-${i}`, x: 8, y: 18 + i * 22, w: 6, h: 20, fill: lOn ? YELLOW : DARK, opacity: lOn ? 1 : 0.45 },
      { key: `r-${i}`, x: 86, y: 18 + i * 22, w: 6, h: 20, fill: rOn ? YELLOW : DARK, opacity: rOn ? 1 : 0.45 },
    );
  }
  return bars;
});

const pllBars = computed(() => visual.value.bars || []);
const pllHeadlights = computed(() => visual.value.headlights || []);

const pllArrowLines = computed(() => {
  const centerOf = (idx) => {
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    return [28 + c * 22, 28 + r * 22];
  };

  return (visual.value.arrows || []).map((arrow, i) => {
    const [x1, y1] = centerOf(arrow.from);
    const [x2, y2] = centerOf(arrow.to);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const pad = 5.5;

    return {
      key: `arr-${i}`,
      x1: x1 + (dx / len) * pad,
      y1: y1 + (dy / len) * pad,
      x2: x2 - (dx / len) * pad,
      y2: y2 - (dy / len) * pad,
      bidir: Boolean(arrow.bidir),
    };
  });
});

// Beginner / F2L mini diagram
const accentColor = computed(() => (visual.value.type === 'f2l' ? '#38BDF8' : '#22C55E'));
const badgeText = computed(() => visual.value.badge || visual.value.tag || 'F2L');

const miniCells = computed(() => {
  const topStr = (visual.value.top || 'WWWWWWWW.').padEnd(9, '.');
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const ch = topStr[idx];
      let fill = DARK;
      if (ch === 'W') fill = WHITE;
      if (ch === 'Y') fill = YELLOW;
      if (idx === 8 && visual.value.type === 'f2l') fill = accentColor.value;
      cells.push({
        idx,
        x: 26 + c * 16,
        y: 18 + r * 16,
        fill,
      });
    }
  }
  return cells;
});
</script>

<template>
  <!-- OLL Diagram -->
  <svg
    v-if="visual.type === 'oll'"
    viewBox="0 0 100 100"
    :width="size"
    :height="size"
    class="shrink-0 drop-shadow-sm"
    role="img"
    :aria-label="`${alg.name} OLL pattern`"
  >
    <rect
      v-for="cell in topCells"
      :key="cell.idx"
      :x="cell.x"
      :y="cell.y"
      width="20"
      height="20"
      rx="3.5"
      :fill="cell.fill"
      :stroke="STROKE"
      stroke-width="1.5"
    />
    <rect
      v-for="bar in ollSideBars"
      :key="bar.key"
      :x="bar.x"
      :y="bar.y"
      :width="bar.w"
      :height="bar.h"
      rx="2"
      :fill="bar.fill"
      :opacity="bar.opacity"
    />
  </svg>

  <!-- PLL Diagram -->
  <svg
    v-else-if="visual.type === 'pll'"
    viewBox="0 0 100 100"
    :width="size"
    :height="size"
    class="shrink-0 drop-shadow-sm"
    role="img"
    :aria-label="`${alg.name} PLL pattern`"
  >
    <defs>
      <marker
        :id="markerId"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="4.5"
        markerHeight="4.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EF4444" />
      </marker>
    </defs>

    <!-- Full yellow top face -->
    <rect
      v-for="cell in topCells"
      :key="cell.idx"
      :x="cell.x"
      :y="cell.y"
      width="20"
      height="20"
      rx="3.5"
      :fill="YELLOW"
      :stroke="STROKE"
      stroke-width="1.5"
    />

    <!-- Solved Bars -->
    <rect v-if="pllBars.includes('U')" x="18" y="8" width="64" height="6" rx="2.5" :fill="BAR_COLOR" />
    <rect v-if="pllBars.includes('D')" x="18" y="86" width="64" height="6" rx="2.5" :fill="BAR_COLOR" />
    <rect v-if="pllBars.includes('L')" x="8" y="18" width="6" height="64" rx="2.5" :fill="BAR_COLOR" />
    <rect v-if="pllBars.includes('R')" x="86" y="18" width="6" height="64" rx="2.5" :fill="BAR_COLOR" />

    <!-- Headlights -->
    <template v-if="pllHeadlights.includes('U')">
      <rect x="18" y="8" width="20" height="6" rx="2" :fill="HL_COLOR" />
      <rect x="62" y="8" width="20" height="6" rx="2" :fill="HL_COLOR" />
    </template>
    <template v-if="pllHeadlights.includes('D')">
      <rect x="18" y="86" width="20" height="6" rx="2" :fill="HL_COLOR" />
      <rect x="62" y="86" width="20" height="6" rx="2" :fill="HL_COLOR" />
    </template>
    <template v-if="pllHeadlights.includes('L')">
      <rect x="8" y="18" width="6" height="20" rx="2" :fill="HL_COLOR" />
      <rect x="8" y="62" width="6" height="20" rx="2" :fill="HL_COLOR" />
    </template>
    <template v-if="pllHeadlights.includes('R')">
      <rect x="86" y="18" width="6" height="20" rx="2" :fill="HL_COLOR" />
      <rect x="86" y="62" width="6" height="20" rx="2" :fill="HL_COLOR" />
    </template>

    <!-- Swap Arrows -->
    <line
      v-for="line in pllArrowLines"
      :key="line.key"
      :x1="line.x1"
      :y1="line.y1"
      :x2="line.x2"
      :y2="line.y2"
      stroke="#EF4444"
      stroke-width="3.2"
      stroke-linecap="round"
      :marker-end="`url(#${markerId})`"
      :marker-start="line.bidir ? `url(#${markerId})` : undefined"
    />
  </svg>

  <!-- Beginner & F2L Layered Diagram -->
  <svg
    v-else
    viewBox="0 0 100 100"
    :width="size"
    :height="size"
    class="shrink-0 drop-shadow-sm"
    role="img"
    :aria-label="`${alg.name} diagram`"
  >
    <rect x="10" y="10" width="80" height="80" rx="14" fill="#1E293B" stroke="#334155" stroke-width="2" />
    <rect
      v-for="cell in miniCells"
      :key="cell.idx"
      :x="cell.x"
      :y="cell.y"
      width="14"
      height="14"
      rx="2.5"
      :fill="cell.fill"
    />
    <rect
      x="18"
      y="70"
      width="64"
      height="14"
      rx="5"
      :fill="accentColor"
      fill-opacity="0.2"
      :stroke="accentColor"
      stroke-width="1"
    />
    <text
      x="50"
      y="80"
      text-anchor="middle"
      font-family="JetBrains Mono, monospace"
      font-size="8.5"
      font-weight="700"
      :fill="accentColor"
    >
      {{ badgeText }}
    </text>
  </svg>
</template>
