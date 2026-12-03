#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const rootDir = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(rootDir, 'data');

const errors = [];

function loadYaml(relPath) {
  const fullPath = path.join(dataDir, relPath);
  try {
    return yaml.load(fs.readFileSync(fullPath, 'utf8'), { filename: relPath });
  } catch (err) {
    errors.push(`Failed to parse ${relPath}: ${err.message}`);
    return null;
  }
}

const stagesConfig = loadYaml('stages.yaml');
const triggersConfig = loadYaml('triggers.yaml');

const validStageIds = new Set((stagesConfig?.stages || []).map((s) => s.id));
if (validStageIds.size === 0) {
  errors.push('stages.yaml must define at least one stage.');
}

if (!Array.isArray(triggersConfig?.triggers) || triggersConfig.triggers.length === 0) {
  errors.push('triggers.yaml must define at least one trigger.');
}

const algFiles = ['algorithms/beginner.yaml', 'algorithms/f2l.yaml', 'algorithms/oll.yaml', 'algorithms/pll.yaml'];
const seenIds = new Set();
const stageCounts = {};
let totalCount = 0;

const VALID_SIDES = new Set(['U', 'R', 'D', 'L']);

for (const file of algFiles) {
  const pack = loadYaml(file);
  if (!pack || !Array.isArray(pack.algorithms)) {
    errors.push(`${file}: missing "algorithms" array.`);
    continue;
  }

  for (const [idx, alg] of pack.algorithms.entries()) {
    const loc = `${file}#${idx} (${alg?.id || 'no-id'})`;
    const stage = alg.stage || pack.stage;

    if (!alg.id) errors.push(`${loc}: missing "id"`);
    else if (seenIds.has(alg.id)) errors.push(`${loc}: duplicate id "${alg.id}"`);
    else seenIds.add(alg.id);

    if (!stage || !validStageIds.has(stage)) {
      errors.push(`${loc}: invalid stage "${stage}"`);
    } else {
      stageCounts[stage] = (stageCounts[stage] || 0) + 1;
    }

    for (const field of ['name', 'group', 'alg', 'recognition', 'visual']) {
      if (!alg[field]) errors.push(`${loc}: missing "${field}"`);
    }

    const v = alg.visual;
    if (v?.type === 'oll') {
      const top = String(v.top || '').replace(/\s+/g, '');
      if (top.length !== 9 || !/^[YW.]{9}$/.test(top)) {
        errors.push(`${loc}: visual.top must have 9 chars of Y/W/. (got "${top}")`);
      }
      for (const side of VALID_SIDES) {
        const arr = v.sides?.[side];
        if (!Array.isArray(arr) || arr.length !== 3) {
          errors.push(`${loc}: visual.sides.${side} must be an array of length 3`);
        }
      }
    } else if (v?.type === 'pll') {
      for (const side of [...(v.bars || []), ...(v.headlights || [])]) {
        if (!VALID_SIDES.has(side)) {
          errors.push(`${loc}: invalid PLL side "${side}"`);
        }
      }
      for (const arrow of v.arrows || []) {
        const from = Array.isArray(arrow) ? arrow[0] : arrow.from;
        const to = Array.isArray(arrow) ? arrow[1] : arrow.to;
        if (!Number.isInteger(from) || from < 0 || from > 8 || !Number.isInteger(to) || to < 0 || to > 8) {
          errors.push(`${loc}: invalid PLL arrow (${from} -> ${to})`);
        }
      }
    }

    totalCount++;
  }
}

if (errors.length > 0) {
  console.error('YAML validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`✓ Validated ${totalCount} algorithms across ${Object.keys(stageCounts).length} stages:`);
for (const stage of stagesConfig.stages) {
  console.log(`  • ${stage.id.padEnd(12)} ${String(stageCounts[stage.id] || 0).padStart(3)} cases  (${stage.title})`);
}
