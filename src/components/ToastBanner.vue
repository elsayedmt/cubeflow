<script setup>
import { useCubeStore } from '../stores/useCubeStore.js';

const { state } = useCubeStore();
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="fixed bottom-4 right-4 z-50 pointer-events-none transition-all duration-200 bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 px-3.5 py-2 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2"
    :class="state.toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'"
  >
    <span class="w-2 h-2 rounded-full" :class="state.toast.color"></span>
    <span>{{ state.toast.message }}</span>
  </div>
</template>
