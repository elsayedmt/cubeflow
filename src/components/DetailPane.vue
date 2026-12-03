<script setup>
import { computed, ref, watch } from 'vue';
import { TRIGGERS, invertAlgorithm } from '../data/catalog.js';
import { useCubeStore } from '../stores/useCubeStore.js';
import CubeDiagram from './CubeDiagram.vue';
import AlgorithmNotation from './AlgorithmNotation.vue';

const {
  state,
  selectedAlgorithm,
  activeAlgorithmVariants,
  activeAlgorithmNotation,
  activeMoves,
  toggleKnown,
  selectVariant,
  toggleSingleReveal,
  revealCurrent,
  stepReset,
  stepPrev,
  stepNext,
  ratePractice,
  rateNailed,
  cyclePattern,
  showToast,
} = useCubeStore();

const showSetup = ref(false);

const alg = selectedAlgorithm;
const isKnown = computed(() => (alg.value ? state.knownIds.has(alg.value.id) : false));
const isHidden = computed(() => state.recallMode && !state.revealedCurrent);
const masteryInfo = computed(() => (alg.value ? state.mastery[alg.value.id] : null) || { streak: 0, status: null });
const setupMoves = computed(() => invertAlgorithm(activeAlgorithmNotation.value));

watch(
  () => alg.value?.id,
  () => {
    showSetup.value = false;
  },
);

const TONE_DOTS = {
  amber: 'bg-amber-400',
  rose: 'bg-rose-500',
  sky: 'bg-sky-400',
};

async function copyText(text, label = 'Copied') {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast(`${label}: ${text}`);
  } catch {
    showToast('Could not copy to clipboard', 'bg-rose-500');
  }
}

function copyAlgorithm() {
  const plain = activeAlgorithmNotation.value.replace(/[()]/g, '');
  copyText(plain, 'Copied');
}

function copySetup() {
  copyText(setupMoves.value, 'Copied setup');
}
</script>

<template>
  <aside class="w-full lg:w-[410px] xl:w-[450px] shrink-0 bg-white dark:bg-slate-900 flex flex-col lg:overflow-y-auto">
    <div v-if="alg" class="p-4 sm:p-5 space-y-5 flex-1">
      <!-- Top Header: Case Metadata + Star Button -->
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/30">
              {{ alg.code || alg.stage.toUpperCase() }}
            </span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {{ alg.group }}
            </span>
            <span
              v-if="alg.twoLook"
              class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25"
            >
              2-Look
            </span>
          </div>
          <h3 class="text-lg sm:text-xl font-extrabold tracking-tight mt-1.5">{{ alg.name }}</h3>
        </div>

        <button
          type="button"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 shrink-0 cursor-pointer"
          :class="
            isKnown
              ? 'bg-amber-400/15 border-amber-400/50 text-amber-600 dark:text-amber-300'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400/50'
          "
          @click="toggleKnown(alg.id)"
        >
          <svg
            class="w-4 h-4"
            :class="isKnown ? 'text-amber-400 fill-amber-400' : ''"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
          <span>{{ isKnown ? 'Known' : 'Star Alg' }}</span>
        </button>
      </div>

      <!-- Large Visual Pattern Card + Recognition Notes -->
      <div class="rounded-2xl p-4 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-4">
        <div class="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <CubeDiagram :alg="alg" :size="112" />
        </div>
        <div class="flex-1 text-center sm:text-left">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Recognition &amp; Orientation
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
            {{ alg.recognition }}
          </p>
          <div class="mt-2.5 flex items-center justify-center sm:justify-start gap-2 text-[11px] text-slate-500">
            <span class="font-mono px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {{ activeMoves.length }} moves (HTM)
            </span>
            <span v-if="masteryInfo.streak > 0" class="font-semibold text-emerald-500">
              🔥 {{ masteryInfo.streak }} streak
            </span>
          </div>
        </div>
      </div>

      <!-- Algorithm Box with Recall Mask, Variants & Setup Moves -->
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 overflow-hidden">
        <div class="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800/90 bg-slate-50/80 dark:bg-slate-900/80 flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Algorithm &amp; Triggers
            </span>

            <!-- Variant Switcher when altAlgs exist -->
            <div v-if="activeAlgorithmVariants.length > 1" class="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
              <button
                v-for="(_, idx) in activeAlgorithmVariants"
                :key="idx"
                type="button"
                class="px-1.5 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer"
                :class="
                  state.activeAlgVariantIndex === idx
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-amber-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                "
                @click="selectVariant(idx)"
              >
                {{ idx === 0 ? 'Main' : `Alt ${idx}` }}
              </button>
            </div>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-400/15 hover:bg-amber-400/25 text-amber-600 dark:text-amber-300 border border-amber-400/30 transition cursor-pointer"
              @click="toggleSingleReveal"
            >
              {{ isHidden ? '👁 Reveal (Space)' : '🙈 Mask to Test' }}
            </button>
            <button
              type="button"
              class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
              title="Copy plain notation"
              @click="copyAlgorithm"
            >
              Copy
            </button>
          </div>
        </div>

        <div class="relative p-4 min-h-[96px] flex items-center justify-center">
          <div
            class="smooth-reveal font-mono text-base sm:text-lg leading-relaxed text-center"
            :class="isHidden ? 'alg-blur' : 'alg-reveal'"
          >
            <AlgorithmNotation :alg="activeAlgorithmNotation" :highlight-step="state.stepIndex" />
          </div>

          <button
            v-if="isHidden"
            type="button"
            class="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/10 dark:bg-slate-950/20 backdrop-blur-[1px] cursor-pointer group"
            @click="revealCurrent"
          >
            <span class="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold shadow-lg group-hover:scale-105 transition">
              Execute from memory, then click or press Space
            </span>
          </button>
        </div>

        <!-- Setup (Inverse) Drawer + Trigger Color Legend -->
        <div class="px-3.5 py-2 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
            <div class="flex flex-wrap items-center gap-3">
              <span v-for="t in TRIGGERS" :key="t.id" class="flex items-center gap-1">
                <span class="w-2 h-2 rounded-xs" :class="TONE_DOTS[t.tone] || 'bg-slate-400'"></span>
                {{ t.legend }}
              </span>
            </div>
            <button
              type="button"
              class="font-semibold text-indigo-500 dark:text-indigo-400 hover:underline cursor-pointer"
              @click="showSetup = !showSetup"
            >
              {{ showSetup ? 'Hide Setup' : 'Setup Moves ▾' }}
            </button>
          </div>

          <div
            v-if="showSetup"
            class="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
          >
            <div class="min-w-0">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1.5">Inverse:</span>
              <span class="font-mono text-slate-700 dark:text-slate-200 break-words">{{ setupMoves }}</span>
            </div>
            <button
              type="button"
              class="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
              @click="copySetup"
            >
              Copy
            </button>
          </div>
        </div>
      </div>

      <!-- Interactive Step-by-Step Scrubber -->
      <div class="rounded-2xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Move-by-Move Stepper
          </span>
          <span class="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
            {{
              state.stepIndex < 0
                ? `Ready (${activeMoves.length} moves)`
                : `Move ${state.stepIndex + 1} / ${activeMoves.length}: ${activeMoves[state.stepIndex]}`
            }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            @click="stepReset"
          >
            Reset
          </button>
          <button
            type="button"
            class="flex-1 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            @click="stepPrev"
          >
            ← Prev
          </button>
          <button
            type="button"
            class="flex-1 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 dark:hover:bg-slate-600 transition cursor-pointer"
            @click="stepNext"
          >
            Next Move →
          </button>
        </div>
      </div>

      <!-- Self-Rating / Memory Solidification Buttons -->
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Memory Check &amp; Next Case
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            class="py-2.5 px-3 rounded-xl text-xs font-bold border border-amber-400/40 bg-amber-400/10 hover:bg-amber-400/20 text-amber-700 dark:text-amber-300 transition flex items-center justify-center gap-1.5 cursor-pointer"
            @click="ratePractice(alg.id)"
          >
            <span>↻ Needs Practice</span>
          </button>
          <button
            type="button"
            class="py-2.5 px-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-sm shadow-emerald-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
            @click="rateNailed(alg.id)"
          >
            <span>✓ Nailed It (Next)</span>
          </button>
        </div>
      </div>

      <!-- Prev / Next Pattern Footer Navigation -->
      <div class="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          @click="cyclePattern(-1)"
        >
          ← Previous Case
        </button>
        <button
          type="button"
          class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          @click="cyclePattern(1)"
        >
          Next Case →
        </button>
      </div>
    </div>

    <div v-else class="p-6 text-center text-xs text-slate-500">
      Select a pattern to inspect its algorithm.
    </div>
  </aside>
</template>
