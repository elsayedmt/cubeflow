<script setup>
import CubeDiagram from './CubeDiagram.vue';

defineProps({
  alg: {
    type: Object,
    required: true,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  known: {
    type: Boolean,
    default: false,
  },
  mastery: {
    type: Object,
    default: null,
  },
});

defineEmits(['select', 'toggle-known']);
</script>

<template>
  <div
    :data-id="alg.id"
    class="pattern-card group relative rounded-2xl p-3 border cursor-pointer transition-all flex flex-col items-center text-center"
    :class="
      selected
        ? 'bg-white dark:bg-slate-900 border-amber-400 ring-2 ring-amber-400/30 shadow-md'
        : 'bg-white/90 dark:bg-slate-900/75 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm'
    "
    @click="$emit('select', alg.id)"
  >
    <!-- Top Row: Code Badge & Star Toggle -->
    <div class="w-full flex items-center justify-between gap-1 mb-2">
      <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate">
        {{ alg.code || alg.group }}
      </span>

      <div class="flex items-center gap-1">
        <span
          v-if="mastery?.status === 'nailed'"
          class="w-2 h-2 rounded-full bg-emerald-400"
          :title="`Mastered (${mastery.streak}x streak)`"
        ></span>
        <span
          v-else-if="mastery?.status === 'practice'"
          class="w-2 h-2 rounded-full bg-amber-400"
          title="Needs practice"
        ></span>

        <button
          type="button"
          class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          :title="known ? 'Remove from My Known Set' : 'Add to My Known Set'"
          @click.stop="$emit('toggle-known', alg.id)"
        >
          <svg
            class="w-4 h-4"
            :class="known ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Pattern SVG -->
    <div class="my-1 transition-transform duration-150 group-hover:scale-105">
      <CubeDiagram :alg="alg" :size="78" />
    </div>

    <!-- Case Name -->
    <div class="mt-2 w-full">
      <div class="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{{ alg.name }}</div>
      <div class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">{{ alg.group }}</div>
    </div>
  </div>
</template>
