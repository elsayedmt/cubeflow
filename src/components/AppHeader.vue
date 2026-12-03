<script setup>
import { ALL_ALGORITHMS } from '../data/catalog.js';
import { useCubeStore } from '../stores/useCubeStore.js';

const {
  state,
  setFilterMode,
  toggleRecallMode,
  pickRandomDrill,
  toggleTheme,
} = useCubeStore();
</script>

<template>
  <header class="shrink-0 border-b border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 z-30">
    <div class="flex items-center gap-3">
      <!-- Mobile Sidebar Drawer Toggle -->
      <button
        type="button"
        class="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
        aria-label="Toggle Stages Menu"
        @click="state.mobileSidebarOpen = !state.mobileSidebarOpen"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h10" />
        </svg>
      </button>

      <!-- Brand Mark -->
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-0.5 shadow-md shadow-amber-500/15">
          <div class="w-full h-full bg-slate-950 rounded-[10px] grid grid-cols-2 gap-0.5 p-1.5">
            <span class="rounded-[2px] bg-amber-400"></span>
            <span class="rounded-[2px] bg-emerald-400"></span>
            <span class="rounded-[2px] bg-sky-400"></span>
            <span class="rounded-[2px] bg-rose-500"></span>
          </div>
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="font-extrabold text-base sm:text-lg tracking-tight leading-none">CubeFlow</h1>
            <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/25">Drill &amp; Ref</span>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block mt-0.5">
            Layered Algorithm Trainer • YAML-Powered Reference
          </p>
        </div>
      </div>
    </div>

    <!-- Center Global Controls: Known Filter & Recall Mode -->
    <div class="flex items-center gap-2 flex-wrap">
      <!-- Filter: All vs My Known Set -->
      <div class="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80">
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
          :class="
            state.filterMode === 'all'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          "
          @click="setFilterMode('all')"
        >
          <span>All Algs</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
            {{ ALL_ALGORITHMS.length }}
          </span>
        </button>

        <button
          type="button"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
          :class="
            state.filterMode === 'known'
              ? 'bg-amber-400 text-slate-950 shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          "
          @click="setFilterMode('known')"
        >
          <svg
            class="w-3.5 h-3.5"
            :class="state.filterMode === 'known' ? 'text-slate-950' : 'text-amber-400'"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span>My Known Set</span>
          <span
            class="text-[10px] px-1.5 py-0.5 rounded-full"
            :class="
              state.filterMode === 'known'
                ? 'bg-slate-950/15 text-slate-950'
                : 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
            "
          >
            {{ state.knownIds.size }}
          </span>
        </button>
      </div>

      <!-- Global Recall Mode Switch -->
      <button
        type="button"
        class="px-3 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer"
        :class="
          state.recallMode
            ? 'border-amber-400/50 bg-amber-400/15 text-amber-600 dark:text-amber-300'
            : 'border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
        "
        title="Hide algorithms by default so you can test muscle memory (Spacebar to peek)"
        @click="toggleRecallMode"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </svg>
        <span class="hidden sm:inline">Recall Drill:</span>
        <span class="font-bold">{{ state.recallMode ? 'ON' : 'OFF' }}</span>
      </button>

      <!-- Random Drill Card Button -->
      <button
        type="button"
        class="px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer"
        title="Pick a random pattern from your active filter"
        @click="pickRandomDrill"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span class="hidden md:inline">Random Drill</span>
      </button>

      <!-- Theme Toggle -->
      <button
        type="button"
        class="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
        aria-label="Toggle Light/Dark Theme"
        @click="toggleTheme"
      >
        <svg class="w-4 h-4 hidden dark:block text-amber-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <svg class="w-4 h-4 block dark:hidden text-slate-700" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      </button>
    </div>
  </header>
</template>
