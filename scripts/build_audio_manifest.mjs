import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHASE_AUDIO_SCRIPTS, SIMULATION_AUDIO_SCRIPTS } from '../src/data/phaseScripts.js';
import { PRACTICE_WORLDS } from '../src/data/practiceWorlds.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outPath = path.join(rootDir, 'src', 'data', 'audioManifest.json');

// Validate all 10 worlds × 10 questions mathematically and ensure unique IDs
const manifest = [];
const seenIds = new Set();

function addEntry(entry) {
  if (!entry.id || !entry.text) {
    throw new Error(`Invalid audio entry: ${JSON.stringify(entry)}`);
  }
  if (seenIds.has(entry.id)) {
    throw new Error(`Duplicate audio id detected: ${entry.id}`);
  }
  seenIds.add(entry.id);
  manifest.push({ id: entry.id, text: entry.text.trim(), category: entry.category });
}

for (const item of PHASE_AUDIO_SCRIPTS) {
  addEntry({ ...item, category: 'phase' });
}
for (const item of SIMULATION_AUDIO_SCRIPTS) {
  addEntry({ ...item, category: 'simulation' });
}

if (PRACTICE_WORLDS.length !== 10) {
  throw new Error(`Expected 10 worlds, found ${PRACTICE_WORLDS.length}`);
}

const promptSet = new Set();
const answerPositions = [0, 0, 0, 0];

for (const world of PRACTICE_WORLDS) {
  addEntry({ id: `world_${world.id}`, text: world.introSpeech, category: 'world' });

  if (world.questions.length !== 10) {
    throw new Error(`World ${world.id} has ${world.questions.length} questions, expected 10`);
  }

  for (const q of world.questions) {
    const expected = q.kind === 'missing' ? q.a + q.answer : q.a + q.b;
    if (q.kind === 'missing') {
      if (!q.prompt.includes(`${expected}`) || q.answer <= 0) {
        throw new Error(`Math mismatch in missing question ${q.id}`);
      }
    } else if (q.answer !== q.a + q.b) {
      throw new Error(`Math mismatch in ${q.id}: ${q.a} + ${q.b} !== ${q.answer}`);
    }

    if (q.options.length !== 4 || new Set(q.options).size !== 4) {
      throw new Error(`Invalid options in ${q.id}: ${JSON.stringify(q.options)}`);
    }
    const ansIdx = q.options.indexOf(q.answer);
    if (ansIdx === -1) {
      throw new Error(`Answer ${q.answer} missing from options in ${q.id}: ${JSON.stringify(q.options)}`);
    }
    answerPositions[ansIdx] += 1;

    if (promptSet.has(q.prompt)) {
      throw new Error(`Duplicate question prompt: "${q.prompt}" (${q.id})`);
    }
    promptSet.add(q.prompt);

    addEntry({ id: q.id, text: q.speechText, category: 'question' });
    addEntry({ id: q.hintId, text: q.hintSpeechText, category: 'hint' });
  }
}

fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(`Generated ${outPath}`);
console.log(`Total audio clips: ${manifest.length}`);
console.log(`- Phase clips: ${PHASE_AUDIO_SCRIPTS.length}`);
console.log(`- Simulation clips: ${SIMULATION_AUDIO_SCRIPTS.length}`);
console.log(`- World intro clips: ${PRACTICE_WORLDS.length}`);
console.log(`- Practice question clips: ${PRACTICE_WORLDS.length * 10}`);
console.log(`- Practice hint clips: ${PRACTICE_WORLDS.length * 10}`);
console.log(`Answer option distribution [0,1,2,3]: ${JSON.stringify(answerPositions)}`);
