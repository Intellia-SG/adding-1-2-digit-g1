# Adding 1-Digit & 2-Digit Numbers (Grade 1 Math)

Interactive, gamified React + Vite learning module that helps Grade 1 learners master adding 1-digit and 2-digit numbers using mental-math strategies — **Make a Ten**, **Doubles**, **Number Lines**, **Missing Addends**, and **Place Value**.

## Learning Flow

1. **Welcome** — Meet Leo the Lion and preview the learning journey.
2. **Wonder** — Interactive Magic Stones mystery (`19 + 6 → 20 + 5 = 25`) with animated visual reveal.
3. **Story** — 4 illustrated strategy pages with accurate vector math visuals and Back/Next navigation.
4. **Simulate (8 Interactive Stations)** — Hands-on practice with audio guidance, hints, and undo controls:
   - Make a Ten Blocks
   - Number Line Jumps
   - Doubles Mirror
   - Balance Scale
   - Hidden Addend (Mystery Chest)
   - Monster Diner
   - Base Ten Blocks
   - Ten Frames
5. **Practice (10 Worlds × 10 Questions = 100 Unique Challenges)** — Strategy-grouped worlds with shuffled options, earned stars (`0–3`), visual hints with audio, and progress saved in `localStorage`.
6. **Reflect** — XP/stars summary and Detective Journal saved in `localStorage`.

## Tech Stack

- **React 19** + **Vite 8**
- **Tailwind CSS v4** + custom responsive CSS (`320px` to desktop)
- **Framer Motion** & **Lucide React**
- Deployed via **Vercel** ([vercel.json](vercel.json))

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npx eslint --max-warnings=0 src scripts` | Lint active app source and manifest script |
| `node scripts/build_audio_manifest.mjs` | Validate all 100 questions and rebuild `src/data/audioManifest.json` |

## Audio Narration (ElevenLabs)

Narration uses static `.mp3` files in `public/audio/` with a cancellation-safe, zero-overlap playback manager (`src/utils/audioManager.js`) so skipping phases or switching stations never overlaps audio. **No API key is used in frontend code.**

To regenerate all **246 audio clips** (12 phase + 24 simulation + 10 world intros + 100 questions + 100 hints):

1. Copy `.env.example` to `.env.local` (git-ignored):
   ```bash
   cp .env.example .env.local
   ```
2. Add your ElevenLabs API key (**without** a `VITE_` prefix):
   ```env
   ELEVENLABS_API_KEY=your_real_elevenlabs_api_key
   ELEVENLABS_VOICE_ID=Xb7hH8MSUJpSbSDYk0k2
   ```
3. Run the generator:
   ```bash
   # Preview what will be generated (no API calls)
   node generate_elevenlabs_audio.cjs --dry-run

   # Generate only missing files
   node generate_elevenlabs_audio.cjs

   # Overwrite all 246 files with fresh ElevenLabs audio
   node generate_elevenlabs_audio.cjs --force
   ```

Useful filters: `--category=question`, `--category=hint`, `--category=simulation`, or `--prefix=w1_`.

## Project Structure

```text
├── public/audio/                   # Pre-generated narration .mp3 files
├── scripts/
│   └── build_audio_manifest.mjs    # Validates 100 questions & generates audioManifest.json
├── src/
│   ├── App.jsx                     # App shell, header, and all 6 learning phases
│   ├── Simulations.jsx             # 8 interactive simulation stations
│   ├── index.css                   # Tailwind v4 + responsive theme styles
│   ├── components/MathVisuals.jsx  # Vector math illustrations & visual hint aids
│   ├── data/
│   │   ├── phaseScripts.js         # Narration text for phases & simulations
│   │   ├── practiceWorlds.js       # 10 worlds × 10 questions + hints
│   │   └── audioManifest.json      # Auto-generated 246-clip audio manifest
│   └── utils/audioManager.js       # Zero-overlap, cancellation-safe audio player
├── generate_elevenlabs_audio.cjs   # Node CLI script to generate ElevenLabs .mp3 files
├── .env.example                    # Safe env template (no real keys)
└── vercel.json                     # Vercel build configuration
```

## Notes

- Environment files (`.env`, `.env.local`, `.env.*`) are git-ignored; only `.env.example` is committed.
- `npm run lint` (`eslint .`) also checks legacy scratch files in the repo root (`adding-digits-simulation.jsx`, `reference_app.jsx`). Use `npx eslint --max-warnings=0 src scripts` to check the active application code.
