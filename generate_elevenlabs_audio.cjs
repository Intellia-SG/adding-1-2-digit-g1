require('dotenv').config();
const fs = require('fs');
const path = require('path');

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL = 'eleven_multilingual_v2';
const OUT_DIR = path.join(__dirname, 'public', 'audio');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const scripts = [
    { id: "welcome", text: "Welcome to Adding 1-Digit and 2-Digit Numbers! Join Leo the Lion to learn amazing addition strategies to solve problems super fast in your head! " },
    { id: "wonder_intro", text: "The Magic Stones Mystery. Look at these magic stones! 19 blue stones and 6 red stones. Which addition strategy can we use?" },
    { id: "wonder_prompt", text: "Look at these magic stones! 19 blue stones and 6 red stones. Which addition strategy can we use?" },
    { id: "wonder_reveal", text: "Make a 20! Take 1 from the 6 to make 20, leaving 5. 20 plus 5 is 25!" },
    { id: "story_0", text: "Leo the Lion, is practicing for the Grand Addition Tournament! He has to solve addition problems, super fast." },
    { id: "story_1", text: "First strategy... Doubles! When adding two of the same number, just double it! 6 gems, plus 6 gems... is instantly 12!" },
    { id: "story_2", text: "Next, is the Make a Ten trick! To add 8 and 5... take 2, from the 5, to make a perfect 10!" },
    { id: "story_3", text: "Now Leo has 10... and 3 gems left. 10 plus 3... equals 13! He is an Addition Master!" },
    { id: "sim_prompt", text: "Addition Sandbox! Slide to choose numbers and practice strategies quickly in your head." },
    { id: "sim_st1", text: "Station 1! Make a Ten Blocks! Combine the blocks to make a full ten, then add the rest!" },
    { id: "sim_st2", text: "Station 2! Number Line Jumps! Help the frog jump to find the correct total!" },
    { id: "sim_st3", text: "Station 3! Doubles Mirror! Double the items in the mirror to find the sum!" },
    { id: "sim_st4", text: "Station 4! Balance Scale! Put the correct weight on the right so both sides are equal!" },
    { id: "sim_st5", text: "Station 5! Hidden Addend! What number is hiding in the chest to make the total?" },
    { id: "sim_st6", text: "Station 6! Monster Diner! Feed the monster the exact amount of food it wants!" },
    { id: "sim_st7", text: "Station 7! Splitting Numbers! Split the big number into Tens and Ones!" },
    { id: "sim_st8", text: "Station 8! Magical Chest! Combine the two glowing gems to see their sum!" },
    { id: "play_q1", text: "Question 1. Find the sum of 12 and 5." },
    { id: "play_q2", text: "Question 2. If Leo has 23 apples and gets 6 more, how many does he have?" },
    { id: "play_q3", text: "Question 3. What is 14 plus 14?" },
    { id: "play_q4", text: "Question 4. Combine 18 and 4." },
    { id: "play_q5", text: "Question 5. Add 31 and 7 together." },
    { id: "play_q6", text: "Question 6. What is the total of 45 and 5?" },
    { id: "play_q7", text: "Question 7. 29 frogs were on a log, 3 more joined. How many frogs are there now?" },
    { id: "play_q8", text: "Question 8. Find the double of 16." },
    { id: "play_q9", text: "Question 9. If you have 52 and add 8, what do you get?" },
    { id: "play_q10", text: "Question 10. What is 64 plus 9?" },
    { id: "play_q11", text: "Question 11. Find the sum of 37 and 5." },
    { id: "play_q12", text: "Question 12. Combine 48 and 6." },
    { id: "play_q13", text: "Question 13. What is 25 plus 25?" },
    { id: "play_q14", text: "Question 14. Leo collected 19 gems, then found 7 more. How many gems does he have?" },
    { id: "play_q15", text: "Question 15. Add 73 and 8 together." },
    { id: "play_q16", text: "Question 16. What is the total of 81 and 9?" },
    { id: "play_q17", text: "Question 17. If you have 56 and add 6, what do you get?" },
    { id: "play_q18", text: "Question 18. Find the double of 35." },
    { id: "play_q19", text: "Question 19. Combine 49 and 4." },
    { id: "play_q20", text: "Question 20. Find the sum of 88 and 5." },
    { id: "world_1", text: "Level 1: Novice!" },
    { id: "world_2", text: "Level 2: Apprentice!" },
    { id: "world_3", text: "Level 3: Explorer!" },
    { id: "world_4", text: "Level 4: Master!" },
    { id: "world_5", text: "Level 5: Legend!" },
    { id: "correct", text: "Very good" },
    { id: "wrong", text: "Wrong" },
    { id: "reflect_prompt", text: "Leo the Lion wants to know: What is your favorite addition strategy?" },
    { id: "welcome_leo", text: "Help Leo the Lion solve addition problems super fast in his head!" },
    { id: "wonder_full", text: "Look at these magic stones! 19 blue stones and 6 red stones. Which addition strategy can we use? Make a 20! Take 1 from the 6 to make 20, leaving 5. 20 plus 5 is 25!" },
    { id: "sim_st1_r1", text: "Combine the blocks to make a full ten! What is 8 plus 5?" },
    { id: "sim_st1_r2", text: "Combine the blocks to make a full ten! What is 9 plus 4?" },
    { id: "sim_st2_r1", text: "Start at 12, jump forward 5! Tap the number where the frog lands." },
    { id: "sim_st2_r2", text: "Start at 24, jump forward 4! Tap the number where the frog lands." },
    { id: "sim_st3_r1", text: "Tap the mirror to double the 6 apples!" },
    { id: "sim_st3_r2", text: "Tap the mirror to double the 8 donuts!" },
    { id: "sim_st4_r1", text: "Make both sides equal! 10 plus what, equals 14?" },
    { id: "sim_st4_r2", text: "Make both sides equal! 20 plus what, equals 25?" },
    { id: "sim_st5_r1", text: "There are 20 gems in total. You can see 15. Tap the chest to reveal the hidden gems!" },
    { id: "sim_st5_r2", text: "There are 35 gems in total. You can see 30. Tap the chest to reveal the hidden gems!" },
    { id: "sim_st6_r1", text: "The monster has eaten 42 cookies but wants exactly 50! Feed it the right amount!" },
    { id: "sim_st6_r2", text: "The monster has eaten 63 cookies but wants exactly 70! Feed it the right amount!" },
    { id: "sim_st7_r1", text: "Drag the Base Ten blocks to make the number 35!" },
    { id: "sim_st7_r2", text: "Drag the Base Ten blocks to make the number 52!" },
    { id: "sim_st8_r1", text: "Fill the ten frames to solve 8 plus 6!" },
    { id: "sim_st8_r2", text: "Fill the ten frames to solve 9 plus 5!" }
];

async function generateAudio(item) {
  const dest = path.join(OUT_DIR, `${item.id}.mp3`);
  if (fs.existsSync(dest)) {
    console.log(`Skipping ${item.id}.mp3, already exists.`);
    return;
  }

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`;
  const options = {
    method: 'POST',
    headers: {
      'Accept': 'audio/mpeg',
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text: item.text,
      model_id: MODEL,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    })
  };

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      console.error(`Error with ${item.id}: ${response.status} ${response.statusText}`);
      const err = await response.text();
      console.error(err);
      return;
    }
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(dest, Buffer.from(buffer));
    console.log(`Successfully saved ${item.id}.mp3`);
  } catch (error) {
    console.error(`Error fetching ${item.id}:`, error);
  }
}

async function run() {
  if (!API_KEY) {
    console.error("Missing ELEVENLABS_API_KEY in .env");
    process.exit(1);
  }
  for (const item of scripts) {
    await generateAudio(item);
    // Add a small delay to avoid rate limiting
    await new Promise(r => setTimeout(r, 500));
  }
  console.log("All done!");
}

run();
