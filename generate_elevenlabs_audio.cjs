const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load .env.local first (if present), then .env as fallback; never override existing shell env vars.
dotenv.config({ path: [path.join(__dirname, '.env.local'), path.join(__dirname, '.env')] });

// Voice & model configuration (ElevenLabs)
const API_KEY = (process.env.ELEVENLABS_API_KEY || '').trim();
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
const OUT_DIR = path.join(__dirname, 'public', 'audio');
const MANIFEST_PATH = path.join(__dirname, 'src', 'data', 'audioManifest.json');

// CLI flags:
//   --force             Overwrite existing .mp3 files (use when regenerating with ElevenLabs)
//   --category=question Only generate clips for a category (phase|simulation|world|question|hint)
//   --prefix=w1_        Only generate clips whose id starts with prefix
//   --dry-run           Show what would be generated without calling the API
const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const DRY_RUN = args.includes('--dry-run');
const categoryArg = args.find((a) => a.startsWith('--category='))?.split('=')[1];
const prefixArg = args.find((a) => a.startsWith('--prefix='))?.split('=')[1];

function isPlaceholderKey(key) {
  if (!key) return true;
  const lower = key.toLowerCase();
  return (
    lower.includes('your_') ||
    lower.includes('yaaha') ||
    lower.includes('placeholder') ||
    key.length < 15
  );
}

function voiceSettingsFor(category) {
  switch (category) {
    case 'question':
      return { stability: 0.55, similarity_boost: 0.78, style: 0.25, use_speaker_boost: true };
    case 'hint':
      return { stability: 0.62, similarity_boost: 0.78, style: 0.2, use_speaker_boost: true };
    case 'simulation':
      return { stability: 0.52, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true };
    default:
      return { stability: 0.48, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true };
  }
}

async function generateAudio(item, index, total) {
  const dest = path.join(OUT_DIR, `${item.id}.mp3`);
  if (!FORCE && fs.existsSync(dest)) {
    console.log(`[${index}/${total}] Skip ${item.id}.mp3 (already exists; pass --force to overwrite)`);
    return { skipped: true };
  }

  if (DRY_RUN) {
    console.log(`[${index}/${total}] Would generate ${item.id}.mp3 [${item.category}]: ${item.text}`);
    return { dryRun: true };
  }

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`;
  const body = JSON.stringify({
    text: item.text,
    model_id: MODEL,
    voice_settings: voiceSettingsFor(item.category),
  });

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'audio/mpeg',
          'xi-api-key': API_KEY,
          'Content-Type': 'application/json',
        },
        body,
      });

      if (response.status === 429 || response.status >= 500) {
        const waitMs = 1500 * attempt;
        console.warn(`[${index}/${total}] ${item.id}: HTTP ${response.status}, retrying in ${waitMs}ms...`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      if (!response.ok) {
        const errText = await response.text();
        console.error(`[${index}/${total}] ERROR ${item.id}: ${response.status} ${response.statusText}\n${errText}`);
        return { error: true };
      }

      const buffer = await response.arrayBuffer();
      fs.writeFileSync(dest, Buffer.from(buffer));
      console.log(`[${index}/${total}] Saved ${item.id}.mp3 (${Math.round(buffer.byteLength / 1024)} KB)`);
      return { saved: true };
    } catch (err) {
      if (attempt === 3) {
        console.error(`[${index}/${total}] Network error for ${item.id}:`, err.message || err);
        return { error: true };
      }
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }

  return { error: true };
}

async function run() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(`Missing ${MANIFEST_PATH}. Run: node scripts/build_audio_manifest.mjs`);
    process.exit(1);
  }

  let scripts = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  if (categoryArg) scripts = scripts.filter((s) => s.category === categoryArg);
  if (prefixArg) scripts = scripts.filter((s) => s.id.startsWith(prefixArg));

  if (!DRY_RUN && isPlaceholderKey(API_KEY)) {
    console.error(
      'Missing or placeholder ELEVENLABS_API_KEY in .env.local!\n' +
      'Add a valid key to .env.local (without VITE_ prefix):\n' +
      '  ELEVENLABS_API_KEY=sk_...\n' +
      `  ELEVENLABS_VOICE_ID=${VOICE_ID}\n` +
      'Then run:\n' +
      '  node generate_elevenlabs_audio.cjs --force'
    );
    process.exit(1);
  }

  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  console.log(`Voice ID: ${VOICE_ID} | Model: ${MODEL} | Clips to process: ${scripts.length}`);
  let saved = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < scripts.length; i++) {
    const res = await generateAudio(scripts[i], i + 1, scripts.length);
    if (res.saved) saved++;
    else if (res.skipped) skipped++;
    else if (res.error) failed++;

    if (!DRY_RUN && !res.skipped) {
      await new Promise((r) => setTimeout(r, 350));
    }
  }

  console.log(`Done! Saved: ${saved}, Skipped: ${skipped}, Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

run();
