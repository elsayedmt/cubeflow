<script setup>
import { computed } from 'vue';
import { parseAlgorithmChunks } from '../data/catalog.js';

const props = defineProps({
  alg: {
    type: String,
    required: true,
  },
  highlightStep: {
    type: Number,
    default: -1,
  },
});

const TONE_CLASSES = {
  amber: 'bg-amber-400/20 text-amber-800 dark:text-amber-200 border border-amber-400/40',
  rose: 'bg-rose-500/20 text-rose-800 dark:text-rose-200 border border-rose-500/40',
  sky: 'bg-sky-500/20 text-sky-800 dark:text-sky-200 border border-sky-500/40',
  default: 'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300/80 dark:border-slate-700',
};

const chunks = computed(() => parseAlgorithmChunks(props.alg));

function triggerClass(trigger) {
  return TONE_CLASSES[trigger?.tone] || TONE_CLASSES.default;
}

function moveClass(index) {
  if (index === props.highlightStep) {
    return 'px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-extrabold shadow-sm scale-105 inline-block';
  }
  if (props.highlightStep >= 0 && index < props.highlightStep) {
    return 'opacity-40';
  }
  return '';
}
</script>

<template>
  <span class="inline-flex flex-wrap items-center justify-center gap-y-1">
    <template v-for="(chunk, idx) in chunks" :key="idx">
      <span
        v-if="chunk.isGroup"
        class="trigger-badge"
        :class="triggerClass(chunk.trigger)"
        :title="chunk.trigger ? chunk.trigger.name : 'Grouped Trigger'"
      >
        <span>(</span>
        <span
          v-for="move in chunk.moves"
          :key="move.index"
          :class="moveClass(move.index)"
        >{{ move.label }}</span>
        <span>)</span>
      </span>

      <span
        v-else
        class="inline-block px-1 py-0.5 mx-0.5 font-semibold"
      >
        <span
          v-for="move in chunk.moves"
          :key="move.index"
          :class="moveClass(move.index)"
        >{{ move.label }}</span>
      </span>
    </template>
  </span>
</template>
