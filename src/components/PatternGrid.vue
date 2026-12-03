<script setup>
import { computed, watch, nextTick } from 'vue';
import { ALL_ALGORITHMS } from '../data/catalog.js';
import { useCubeStore } from '../stores/useCubeStore.js';
import PatternCard from './PatternCard.vue';

const {
  state,
  filteredAlgorithms,
  activeStageObj,
  selectSubGroup,
  selectAlgorithm,
  toggleKnown,
  starVisible,
  setFilterMode,
} = useCubeStore();

const trimmedQuery = computed(() => state.searchQuery.trim());

const subGroupChips = computed(() => {
  if (trimmedQuery.value) return [];
  const stageAlgs = ALL_ALGORITHMS.filter((a) => a.stage === state.activeStage);
  const groups = [...new Set(stageAlgs.map((a) => a.group))];
  const twoLookCount = stageAlgs.filter((a) => a.twoLook).length;

  return [
    { id: 'ALL', label: `All (${stageAlgs.length})` },
    ...(twoLookCount > 0 ? [{ id: '2-LOOK', label: `★ 2-Look Core (${twoLookCount})` }] : []),
    ...groups.map((g) => ({ id: g, label: g })),
  ];
});

const allVisibleStarred = computed(
  () =>
    filteredAlgorithms.value.length > 0 &&
    filteredAlgorithms.value.every((a) => state.knownIds.has(a.id)),
);

// Smoothly scroll newly selected card into view (e.g. keyboard cycling or Random Drill)
watch(
  () => state.selectedAlgId,
  async (id) => {
    await nextTick();
    const el = document.querySelector(`.pattern-card[data-id="${id}"]`);
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },
);
</script>

<template>
  <section class="flex-1 min-w-0 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800/90 bg-slate-50/50 dark:bg-slate-950/60 lg:overflow-hidden">
    <!-- Stage Header & Sub-group Filter Chips -->
    <div class="shrink-0 p-4 border-b border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/25">
              {{ trimmedQuery ? 'SEARCH' : activeStageObj.method }}
            </span>
            <h2 class="text-base sm:text-lg font-bold tracking-tight">
              {{ trimmedQuery ? `Search Results for "${trimmedQuery}"` : activeStageObj.title }}
            </h2>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {{ trimmedQuery ? 'Showing matching patterns across all stages' : activeStageObj.description }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {{ filteredAlgorithms.length }} {{ filteredAlgorithms.length === 1 ? 'case' : 'cases' }}
          </span>
          <button
            type="button"
            class="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-amber-400/60 text-slate-600 dark:text-slate-300 hover:text-amber-300 transition flex items-center gap-1 cursor-pointer"
            title="Star/Unstar all visible cases in this view"
            @click="starVisible"
          >
            <span>{{ allVisibleStarred ? '☆ Unstar Visible' : '★ Star Visible' }}</span>
          </button>
        </div>
      </div>

      <!-- Sub-Group Filter Chips -->
      <div
        v-if="subGroupChips.length > 0"
        class="flex items-center gap-1.5 overflow-x-auto pt-3 pb-0.5 no-scrollbar"
      >
        <button
          v-for="chip in subGroupChips"
          :key="chip.id"
          type="button"
          class="shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer"
          :class="
            state.activeSubGroup === chip.id
              ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 border-slate-900 dark:border-amber-400'
              : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-500'
          "
          @click="selectSubGroup(chip.id)"
        >
          {{ chip.label }}
        </button>
      </div>
    </div>

    <!-- Scrollable Patterns Grid -->
    <div class="flex-1 overflow-y-auto p-4">
      <div
        v-if="filteredAlgorithms.length > 0"
        class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-3"
      >
        <PatternCard
          v-for="alg in filteredAlgorithms"
          :key="alg.id"
          :alg="alg"
          :selected="alg.id === state.selectedAlgId"
          :known="state.knownIds.has(alg.id)"
          :mastery="state.mastery[alg.id]"
          @select="selectAlgorithm"
          @toggle-known="toggleKnown"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="py-16 px-4 text-center max-w-md mx-auto">
        <div class="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/25 text-amber-400 flex items-center justify-center mx-auto mb-3">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </div>
        <h3 class="text-sm font-bold text-slate-800 dark:text-slate-100">
          {{ trimmedQuery ? 'No matching algorithms' : 'No starred algorithms in this stage' }}
        </h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {{
            trimmedQuery
              ? 'Try another case name, trigger, or move sequence.'
              : 'Switch to "All Algs" to star the cases you already know, or use a Quick Star preset in the sidebar.'
          }}
        </p>
        <button
          v-if="!trimmedQuery"
          type="button"
          class="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 transition cursor-pointer"
          @click="setFilterMode('all')"
        >
          Browse All Algorithms
        </button>
      </div>
    </div>
  </section>
</template>
