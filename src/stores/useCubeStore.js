import { reactive, computed } from 'vue';
import { ALL_ALGORITHMS, STAGES, PRESETS, flattenMoves } from '../data/catalog.js';

const STORAGE_KEYS = {
  KNOWN: 'cubeflow_known_algs_v1',
  MASTERY: 'cubeflow_mastery_v1',
  THEME: 'cubeflow_theme_v1',
};

function readStorageJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const defaultKnownIds = ALL_ALGORITHMS
  .filter((a) => a.beginnerDefault || a.twoLook)
  .map((a) => a.id);

const state = reactive({
  activeStage: 'pll',
  activeSubGroup: 'ALL',
  selectedAlgId: 'pll-t',
  activeAlgVariantIndex: 0,
  filterMode: 'all', // 'all' | 'known'
  recallMode: false,
  revealedCurrent: false,
  searchQuery: '',
  knownIds: new Set(readStorageJSON(STORAGE_KEYS.KNOWN, defaultKnownIds)),
  mastery: readStorageJSON(STORAGE_KEYS.MASTERY, {}),
  stepIndex: -1,
  mobileSidebarOpen: false,
  theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  toast: {
    visible: false,
    message: '',
    color: 'bg-emerald-400',
  },
});

let toastTimer = null;
let hashSyncInitialized = false;

function saveKnown() {
  localStorage.setItem(STORAGE_KEYS.KNOWN, JSON.stringify([...state.knownIds]));
}

function saveMastery() {
  localStorage.setItem(STORAGE_KEYS.MASTERY, JSON.stringify(state.mastery));
}

function updateUrlHash() {
  const nextHash = `#/${state.activeStage}/${state.selectedAlgId}`;
  if (window.location.hash !== nextHash) {
    history.replaceState(null, '', nextHash);
  }
}

function applyHashRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return;
  const [stageId, algId] = hash.split('/');

  if (stageId && STAGES.some((s) => s.id === stageId)) {
    state.activeStage = stageId;
    state.activeSubGroup = 'ALL';
  }
  if (algId) {
    const found = ALL_ALGORITHMS.find((a) => a.id === algId);
    if (found) {
      state.activeStage = found.stage;
      state.selectedAlgId = found.id;
      state.activeAlgVariantIndex = 0;
      state.revealedCurrent = false;
      state.stepIndex = -1;
    }
  }
}

function initHashRouting() {
  if (hashSyncInitialized) return;
  hashSyncInitialized = true;
  applyHashRoute();
  updateUrlHash();
  window.addEventListener('hashchange', applyHashRoute);
}

function showToast(message, color = 'bg-emerald-400') {
  state.toast.message = message;
  state.toast.color = color;
  state.toast.visible = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast.visible = false;
  }, 1900);
}

const filteredAlgorithms = computed(() => {
  const q = state.searchQuery.trim().toLowerCase();

  return ALL_ALGORITHMS.filter((alg) => {
    if (!q && state.activeStage && alg.stage !== state.activeStage) return false;

    if (!q && state.activeSubGroup && state.activeSubGroup !== 'ALL') {
      if (state.activeSubGroup === '2-LOOK') {
        if (!alg.twoLook) return false;
      } else if (alg.group !== state.activeSubGroup) {
        return false;
      }
    }

    if (state.filterMode === 'known' && !state.knownIds.has(alg.id)) {
      return false;
    }

    if (q) {
      const hay = `${alg.name} ${alg.code || ''} ${alg.group} ${alg.alg} ${(alg.altAlgs || []).join(' ')} ${alg.recognition}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
});

const activeStageObj = computed(
  () => STAGES.find((s) => s.id === state.activeStage) || STAGES[0],
);

const selectedAlgorithm = computed(
  () =>
    ALL_ALGORITHMS.find((a) => a.id === state.selectedAlgId) ||
    filteredAlgorithms.value[0] ||
    ALL_ALGORITHMS[0],
);

const activeAlgorithmVariants = computed(() => {
  const alg = selectedAlgorithm.value;
  if (!alg) return [];
  return [alg.alg, ...(alg.altAlgs || [])];
});

const activeAlgorithmNotation = computed(() => {
  const variants = activeAlgorithmVariants.value;
  return variants[state.activeAlgVariantIndex] || variants[0] || '';
});

const activeMoves = computed(() => flattenMoves(activeAlgorithmNotation.value));

function syncSelectionToStage() {
  const list = filteredAlgorithms.value;
  if (list.length > 0 && !list.some((a) => a.id === state.selectedAlgId)) {
    state.selectedAlgId = list[0].id;
    state.activeAlgVariantIndex = 0;
    state.revealedCurrent = false;
    state.stepIndex = -1;
    updateUrlHash();
  }
}

function selectStage(stageId) {
  state.activeStage = stageId;
  state.activeSubGroup = 'ALL';
  state.searchQuery = '';
  state.mobileSidebarOpen = false;
  syncSelectionToStage();
  updateUrlHash();
}

function selectSubGroup(subGroup) {
  state.activeSubGroup = subGroup;
  syncSelectionToStage();
}

function selectAlgorithm(algId) {
  const alg = ALL_ALGORITHMS.find((a) => a.id === algId);
  if (!alg) return;
  state.selectedAlgId = alg.id;
  if (state.searchQuery.trim()) {
    state.activeStage = alg.stage;
  }
  state.activeAlgVariantIndex = 0;
  state.revealedCurrent = false;
  state.stepIndex = -1;
  updateUrlHash();
}

function selectVariant(index) {
  state.activeAlgVariantIndex = index;
  state.stepIndex = -1;
}

function setFilterMode(mode) {
  state.filterMode = mode;
  syncSelectionToStage();
}

function setSearchQuery(query) {
  state.searchQuery = query;
  syncSelectionToStage();
}

function toggleKnown(id) {
  const next = new Set(state.knownIds);
  if (next.has(id)) {
    next.delete(id);
    showToast('Removed from My Known Set', 'bg-slate-400');
  } else {
    next.add(id);
    showToast('Added to My Known Set', 'bg-amber-400');
  }
  state.knownIds = next;
  saveKnown();
}

function starVisible() {
  const visible = filteredAlgorithms.value;
  if (visible.length === 0) return;

  const next = new Set(state.knownIds);
  const allStarred = visible.every((a) => next.has(a.id));

  if (allStarred) {
    visible.forEach((a) => next.delete(a.id));
    showToast(`Unstarred ${visible.length} cases`, 'bg-slate-400');
  } else {
    visible.forEach((a) => next.add(a.id));
    showToast(`Starred ${visible.length} cases`, 'bg-amber-400');
  }
  state.knownIds = next;
  saveKnown();
}

function applyPreset(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return;

  if (preset.action === 'clear') {
    state.knownIds = new Set();
    showToast('Cleared starred set', 'bg-rose-400');
  } else if (preset.match) {
    const next = new Set(state.knownIds);
    ALL_ALGORITHMS.forEach((alg) => {
      const matches = Object.entries(preset.match).every(([k, v]) => alg[k] === v);
      if (matches) next.add(alg.id);
    });
    state.knownIds = next;
    showToast(`Applied "${preset.label}" preset`, 'bg-amber-400');
  }
  saveKnown();
  syncSelectionToStage();
}

function toggleRecallMode() {
  state.recallMode = !state.recallMode;
  state.revealedCurrent = false;
  showToast(
    state.recallMode ? 'Recall Drill ON — algorithms hidden' : 'Recall Drill OFF',
    state.recallMode ? 'bg-amber-400' : 'bg-slate-400',
  );
}

function toggleSingleReveal() {
  if (!state.recallMode) {
    state.recallMode = true;
    state.revealedCurrent = false;
  } else {
    state.revealedCurrent = !state.revealedCurrent;
  }
}

function revealCurrent() {
  state.revealedCurrent = true;
}

function pickRandomDrill() {
  const pool = filteredAlgorithms.value;
  if (pool.length === 0) {
    showToast('No cases in current filter', 'bg-rose-500');
    return;
  }
  // Avoid repeating the same card when more than 1 case exists
  const candidates = pool.length > 1 ? pool.filter((a) => a.id !== state.selectedAlgId) : pool;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  state.selectedAlgId = pick.id;
  state.activeAlgVariantIndex = 0;
  state.recallMode = true;
  state.revealedCurrent = false;
  state.stepIndex = -1;
  updateUrlHash();
}

function stepReset() {
  state.stepIndex = -1;
}

function stepPrev() {
  if (state.stepIndex > -1) state.stepIndex--;
}

function stepNext() {
  state.revealedCurrent = true;
  if (state.stepIndex < activeMoves.value.length - 1) {
    state.stepIndex++;
  } else {
    state.stepIndex = -1;
  }
}

function cyclePattern(delta) {
  const list = filteredAlgorithms.value;
  if (list.length === 0) return;
  const idx = list.findIndex((a) => a.id === state.selectedAlgId);
  const nextIdx = (idx + delta + list.length) % list.length;
  state.selectedAlgId = list[nextIdx].id;
  state.activeAlgVariantIndex = 0;
  state.revealedCurrent = false;
  state.stepIndex = -1;
  updateUrlHash();
}

function ratePractice(algId) {
  state.mastery = {
    ...state.mastery,
    [algId]: { streak: 0, status: 'practice' },
  };
  saveMastery();
  showToast('Marked for extra practice', 'bg-amber-400');
  cyclePattern(1);
}

function rateNailed(algId) {
  const prev = state.mastery[algId]?.streak || 0;
  state.mastery = {
    ...state.mastery,
    [algId]: { streak: prev + 1, status: 'nailed' },
  };
  saveMastery();
  showToast(`Nailed! Streak: ${prev + 1}`, 'bg-emerald-400');
  cyclePattern(1);
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  state.theme = isDark ? 'dark' : 'light';
  localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
}

export function useCubeStore() {
  return {
    state,
    filteredAlgorithms,
    activeStageObj,
    selectedAlgorithm,
    activeAlgorithmVariants,
    activeAlgorithmNotation,
    activeMoves,
    initHashRouting,
    showToast,
    selectStage,
    selectSubGroup,
    selectAlgorithm,
    selectVariant,
    setFilterMode,
    setSearchQuery,
    toggleKnown,
    starVisible,
    applyPreset,
    toggleRecallMode,
    toggleSingleReveal,
    revealCurrent,
    pickRandomDrill,
    stepReset,
    stepPrev,
    stepNext,
    cyclePattern,
    ratePractice,
    rateNailed,
    toggleTheme,
  };
}
