const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const OUT_DIR = path.join(__dirname, 'public', 'audio');
const src = fs.readFileSync('generate_elevenlabs_audio.cjs', 'utf-8');
const match = src.match(/const scripts = (\[[\s\S]*?\]);/);
if (match) {
  const scripts = eval(match[1]);
  const playScripts = scripts.filter(s => s.id.startsWith('play_q'));
  const promises = playScripts.map(item => new Promise(resolve => {
    const dest = path.join(OUT_DIR, item.id + '.mp3');
    if (fs.existsSync(dest)) {
      console.log(`Skipping ${item.id}`);
      resolve();
      return;
    }
    const text = item.text.replace(/"/g, '\\"');
    exec(`npx @hocgin/tts-cli --text "${text}" --voice en-IN-NeerjaNeural --pitch +10Hz --rate +5% --output "${dest}"`, (err) => {
      if (err) console.error(`Error for ${item.id}:`, err);
      else console.log(`Saved ${item.id}`);
      resolve();
    });
  }));
  Promise.all(promises).then(() => console.log('All fallback audio done!'));
} else {
  console.log('Could not find scripts array.');
}
