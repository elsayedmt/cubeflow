<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useCubeStore } from './stores/useCubeStore.js';
import AppHeader from './components/AppHeader.vue';
import StageSidebar from './components/StageSidebar.vue';
import PatternGrid from './components/PatternGrid.vue';
import DetailPane from './components/DetailPane.vue';
import ToastBanner from './components/ToastBanner.vue';

const {
  state,
  initHashRouting,
  toggleSingleReveal,
  cyclePattern,
} = useCubeStore();

const sidebarRef = ref(null);

function handleKeydown(e) {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (e.key === 'Escape') {
      document.activeElement.blur();
    }
    return;
  }

  if (e.code === 'Space') {
    e.preventDefault();
    toggleSingleReveal();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    cyclePattern(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    cyclePattern(-1);
  } else if (e.key === '/') {
    e.preventDefault();
    state.mobileSidebarOpen = true;
    sidebarRef.value?.focusSearch();
  }
}

onMounted(() => {
  initHashRouting();
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <div class="min-h-screen lg:h-screen flex flex-col lg:overflow-hidden">
    <AppHeader />

    <!-- Main 3-Pane Workbench -->
    <div class="flex-1 flex flex-col lg:flex-row lg:overflow-hidden relative">
      <StageSidebar ref="sidebarRef" />
      <PatternGrid />
      <DetailPane />
    </div>

    <ToastBanner />
  </div>
</template>
