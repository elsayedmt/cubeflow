import stagesConfig from '../../data/stages.yaml';
import triggersConfig from '../../data/triggers.yaml';
import beginnerYaml from '../../data/algorithms/beginner.yaml';
import f2lYaml from '../../data/algorithms/f2l.yaml';
import ollYaml from '../../data/algorithms/oll.yaml';
import pllYaml from '../../data/algorithms/pll.yaml';

export const METHODS = stagesConfig.methods || [];
export const STAGES = stagesConfig.stages || [];
export const PRESETS = stagesConfig.presets || [];
export const TRIGGERS = triggersConfig.triggers || [];

/**
 * Normalize an algorithm pack loaded from YAML.
 */
function normalizePack(pack) {
  const defaultStage = pack.stage;
  return (pack.algorithms || []).map((entry) => {
    const visual = entry.visual ? { ...entry.visual } : null;

    if (visual && typeof visual.top === 'string') {
      visual.top = visual.top.replace(/\s+/g, '');
    }

    if (visual && Array.isArray(visual.arrows)) {
      visual.arrows = visual.arrows.map((arrow) => {
        if (Array.isArray(arrow)) {
          return { from: arrow[0], to: arrow[1], bidir: Boolean(arrow[2]) };
        }
        return {
          from: arrow.from,
          to: arrow.to,
          bidir: Boolean(arrow.bidir),
        };
      });
    }

    return {
      ...entry,
      stage: entry.stage || defaultStage,
      twoLook: Boolean(entry.twoLook),
      beginnerDefault: Boolean(entry.beginnerDefault),
      altAlgs: Array.isArray(entry.altAlgs) ? entry.altAlgs : [],
      visual,
    };
  });
}

export const ALL_ALGORITHMS = [
  ...normalizePack(beginnerYaml),
  ...normalizePack(f2lYaml),
  ...normalizePack(ollYaml),
  ...normalizePack(pllYaml),
];

// Build fast lookup map from normalized trigger string -> trigger definition
const TRIGGER_LOOKUP = new Map();
for (const trigger of TRIGGERS) {
  for (const pattern of trigger.patterns || []) {
    TRIGGER_LOOKUP.set(pattern.replace(/\s+/g, ' ').trim(), trigger);
  }
}

export function findTrigger(normalizedInner) {
  return TRIGGER_LOOKUP.get(normalizedInner) || null;
}

/**
 * Split algorithm notation into move tokens (excluding parentheses).
 */
export function flattenMoves(algStr) {
  return (algStr || '')
    .replace(/[()]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Parse algorithm string into renderable chunks (parenthesized trigger groups + standalone moves)
 * with absolute move indices for the step-by-step scrubber.
 */
export function parseAlgorithmChunks(algStr) {
  const parts = (algStr || '').match(/\([^)]+\)|\S+/g) || [];
  let moveCursor = 0;

  return parts.map((part) => {
    const isGroup = part.startsWith('(') && part.endsWith(')');
    const inner = isGroup ? part.slice(1, -1) : part;
    const normalized = inner.replace(/\s+/g, ' ').trim();
    const trigger = isGroup ? findTrigger(normalized) : null;

    const moves = inner
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((label) => ({
        label,
        index: moveCursor++,
      }));

    return {
      isGroup,
      trigger,
      moves,
    };
  });
}

/**
 * Compute the inverse (setup) sequence for an algorithm.
 * Applying the setup moves to a solved cube produces the pattern.
 */
export function invertAlgorithm(algStr) {
  const moves = flattenMoves(algStr);
  return moves
    .slice()
    .reverse()
    .map((move) => {
      if (move.endsWith("2'")) return move.slice(0, -1); // R2' -> R2
      if (move.endsWith('2')) return move;               // R2  -> R2
      if (move.endsWith("'")) return move.slice(0, -1);  // R'  -> R
      return `${move}'`;                                 // R   -> R'
    })
    .join(' ');
}
