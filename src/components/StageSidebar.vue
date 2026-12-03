<script setup>
import { computed, ref } from 'vue';
import { METHODS, STAGES, PRESETS, ALL_ALGORITHMS } from '../data/catalog.js';
import { useCubeStore } from '../stores/useCubeStore.js';

const {
  state,
  selectStage,
  setSearchQuery,
  applyPreset,
} = useCubeStore();

const searchInputEl = ref(null);

const groupedStages = computed(() =>
  METHODS.map((method) => ({
    ...method,
    stages: STAGES.filter((st) => st.method === method.id).map((st) => {
      const stageAlgs = ALL_ALGORITHMS.filter((a) => a.stage === st.id);
      const knownCount = stageAlgs.filter((a) => state.knownIds.has(a.id)).length;
      return {
        ...st,
        totalCount: stageAlgs.length,
        knownCount,
      };
    }),
  })),
);

function focusSearch() {
  searchInputEl.value?.focus();
}

defineExpose({ focusSearch });
</script>

<template>
  <!-- Mobile Backdrop -->
  <div
    v-if="state.mobileSidebarOpen"
    class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 lg:hidden"
    @click="state.mobileSidebarOpen = false"
  ></div>

  <!-- Left Sidebar -->
  <aside
    class="fixed lg:static inset-y-0 left-0 z-40 w-72 xl:w-80 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800/90 flex flex-col transform lg:translate-x-0 transition-transform duration-200 ease-out"
    :class="state.mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
  >
    <!-- Search & Quick Presets -->
    <div class="p-3.5 border-b border-slate-200 dark:border-slate-800/80 space-y-2.5">
      <div class="relative">
        <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref="searchInputEl"
          :value="state.searchQuery"
          type="text"
          placeholder="Search case, trigger, or moves ( / )"
          class="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
          @input="setSearchQuery($event.target.value)"
        />
        <button
          v-if="state.searchQuery"
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
          aria-label="Clear search"
          @click="setSearchQuery('')"
        >
          ✕
        </button>
      </div>

      <!-- Quick Starter Preset Pills -->
      <div class="flex items-center justify-between gap-1 text-[11px]">
        <span class="text-slate-500 dark:text-slate-400 font-medium">Quick Star:</span>
        <div class="flex gap-1">
          <button
            v-for="preset in PRESETS"
            :key="preset.id"
            type="button"
            class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition font-medium cursor-pointer"
            :class="
              preset.action === 'clear'
                ? 'hover:bg-rose-500/20 hover:text-rose-300 text-slate-500 dark:text-slate-400'
                : 'hover:bg-amber-400/20 hover:text-amber-300 text-slate-600 dark:text-slate-300'
            "
            :title="preset.description"
            @click="applyPreset(preset.id)"
          >
            {{ preset.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Layered Navigation Tree -->
    <nav class="flex-1 overflow-y-auto p-3 space-y-4">
      <div v-for="group in groupedStages" :key="group.id">
        <div class="px-2 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {{ group.label }}
        </div>
        <div class="space-y-1">
          <button
            v-for="st in group.stages"
            :key="st.id"
            type="button"
            class="w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 cursor-pointer"
            :class="
              state.activeStage === st.id && !state.searchQuery
                ? 'bg-amber-400/15 border-amber-400/50 text-slate-900 dark:text-white shadow-xs'
                : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
            "
            @click="selectStage(st.id)"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-[11px] font-extrabold font-mono"
                :class="
                  state.activeStage === st.id && !state.searchQuery
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                {{ st.icon }}
              </span>
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">{{ st.title }}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ st.subtitle }}</div>
              </div>
            </div>
            <span
              class="shrink-0 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md"
              :class="
                st.knownCount > 0
                  ? 'bg-amber-400/15 text-amber-600 dark:text-amber-300'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
              "
            >
              {{ st.knownCount }}/{{ st.totalCount }}
            </span>
          </button>
        </div>
      </div>
    </nav>

    <!-- Keyboard Shortcut Legend Footer -->
    <div class="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
      <span class="flex items-center gap-1">
        <kbd class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px]">←</kbd>
        <kbd class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px]">→</kbd>
        Cycle
      </span>
      <span class="flex items-center gap-1">
        <kbd class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px]">Space</kbd>
        Reveal
      </span>
    </div>
  </aside>
</template>
