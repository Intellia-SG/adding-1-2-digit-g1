const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const OUT_DIR = path.join(__dirname, 'public', 'audio');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const scripts = [
    { id: "welcome", text: "Welcome to Adding 1-Digit and 2-Digit Numbers!" },
    { id: "wonder_intro", text: "The Magic Stones Mystery. Look at these magic stones! 19 blue stones and 6 red stones. Which addition strategy can we use?" },
    { id: "wonder_prompt", text: "Look at these magic stones! 19 blue stones and 6 red stones. Which addition strategy can we use?" },
    { id: "wonder_reveal", text: "Make a 20! Take 1 from the 6 to make 20, leaving 5. 20 plus 5 is 25!" },
    { id: "story_0", text: "Leo the Lion, is practicing for the Grand Addition Tournament! He has to solve addition problems, super fast." },
    { id: "story_1", text: "First strategy... Doubles! When adding two of the same number, just double it! 6 gems, plus 6 gems... is instantly 12!" },
    { id: "story_2", text: "Next, is the Make a Ten trick! To add 8 and 5... take 2, from the 5, to make a perfect 10!" },
    { id: "story_3", text: "Now Leo has 10... and 3 gems left. 10 plus 3... equals 13! He is an Addition Master!" },
    { id: "sim_prompt", text: "Addition Sandbox! Slide to choose numbers and practice strategies quickly in your head." },
    { id: "world_1", text: "Level 1: Novice!" },
    { id: "world_2", text: "Level 2: Apprentice!" },
    { id: "world_3", text: "Level 3: Explorer!" },
    { id: "world_4", text: "Level 4: Master!" },
    { id: "world_5", text: "Level 5: Legend!" },
    { id: "q_drag", text: "Find the missing part to complete the addition!" },
    { id: "q_theory", text: "Which Addition Strategy is fastest to solve this problem?" },
    { id: "q_tap", text: "Tap to use the Make a Ten trick! Tap exactly the right amount of gems to make 10!" },
    { id: "q_find_whole", text: "Use a Strategy! What do these two numbers make together?" },
    { id: "q_balance", text: "Select the two numbers that make the total!" },
    { id: "correct", text: "Awesome! Great strategy!" },
    { id: "wrong", text: "Oops, let's try the next one!" },
    { id: "reflect_prompt", text: "Leo the Lion wants to know: What is your favorite addition strategy?" }
];

const promises = scripts.map(item => {
  return new Promise((resolve) => {
    const filename = `${item.id}.mp3`;
    const dest = path.join(OUT_DIR, filename);
    if (fs.existsSync(dest)) {
      console.log(`Skipping ${filename}`);
      resolve();
      return;
    }
    exec(`npx @hocgin/tts-cli --text "${item.text.replace(/"/g, '\\"')}" --voice en-IN-NeerjaNeural --pitch +10Hz --rate +5% --output "${dest}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error with ${filename}: ${error.message}`);
      } else {
        console.log(`Successfully saved ${filename}`);
      }
      resolve();
    });
  });
});

Promise.all(promises).then(() => console.log('All done!'));
