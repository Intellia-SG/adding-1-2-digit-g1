// 10 Worlds × 10 Unique Grade 1 Questions = 100 Questions with Hints & Speech Texts
// Every question has:
// - unique audio IDs: w{world}_q{num} and w{world}_q{num}_hint
// - 4 unique options with deterministic non-predictable answer position
// - exact math checked automatically by scripts/build_audio_manifest.mjs

const NUM_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS_WORDS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export function numberToWords(n) {
  if (n < 20) return NUM_WORDS[n] ?? String(n);
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o === 0 ? TENS_WORDS[t] : `${TENS_WORDS[t]}-${NUM_WORDS[o]}`;
}

function makeOptions(answer, seed) {
  const candidates = [
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
    answer + 10,
    answer - 10,
    answer + 3,
    answer - 3,
  ].filter((v) => v > 0 && v <= 99 && v !== answer);

  const unique = [];
  for (const c of candidates) {
    if (!unique.includes(c)) unique.push(c);
    if (unique.length === 3) break;
  }

  // Deterministic rotation so correct answer spreads across positions 0, 1, 2, 3
  const opts = [answer, ...unique];
  const shift = seed % 4;
  return opts.map((_, i) => opts[(i + shift) % 4]);
}

function makeQ({ worldId, index, a, b, answer, kind = 'sum', prompt, speechText, hint, hintSpeechText, visual }) {
  const qNum = index + 1;
  const id = `w${worldId}_q${qNum}`;
  const hintId = `${id}_hint`;
  const computedAnswer = answer !== undefined ? answer : a + b;
  const seed = worldId * 7 + index * 3 + computedAnswer;

  return {
    id,
    hintId,
    worldId,
    qNum,
    a,
    b,
    answer: computedAnswer,
    kind,
    prompt,
    speechText,
    hint,
    hintSpeechText,
    options: makeOptions(computedAnswer, seed),
    visual: visual || (kind === 'missing' ? 'missing' : kind === 'doubles' ? 'doubles' : 'base10'),
  };
}

function makeAddQ(worldId, index, a, b, style = 'sum', customHint, customHintSpeech, visual) {
  const total = a + b;
  const aOnes = a % 10;
  const aTens = Math.floor(a / 10) * 10;
  const needToTen = 10 - aOnes;
  const regroups = aOnes + b >= 10 && aOnes !== 0;

  let prompt = `${a} + ${b} = ?`;
  let speechText = `Question ${index + 1}. What is ${a} plus ${b}?`;
  if (style === 'find-sum') {
    prompt = `Find the sum of ${a} and ${b}.`;
    speechText = `Question ${index + 1}. Find the sum of ${a} and ${b}.`;
  } else if (style === 'combine') {
    prompt = `Combine ${a} and ${b}.`;
    speechText = `Question ${index + 1}. Combine ${a} and ${b}.`;
  } else if (style === 'double') {
    prompt = `Double ${a}: What is ${a} + ${b}?`;
    speechText = `Question ${index + 1}. What is the double of ${a}? That is ${a} plus ${b}.`;
  } else if (style === 'make-ten') {
    prompt = `Make a ten! ${a} + ${b} = ?`;
    speechText = `Question ${index + 1}. Make a ten to solve ${a} plus ${b}.`;
  }

  let hint = customHint;
  let hintSpeechText = customHintSpeech;

  if (!hint) {
    if (a === b) {
      const ones = a % 10;
      const tens = Math.floor(a / 10) * 10;
      hint = tens > 0
        ? `Double the tens (${tens} + ${tens} = ${tens * 2}) and double the ones (${ones} + ${ones} = ${ones * 2}). Add those two results together!`
        : `Think of a double! Make two equal groups of ${a} and count them all together.`;
      hintSpeechText = tens > 0
        ? `Hint: Double the tens: ${tens} plus ${tens} equals ${tens * 2}. Then double the ones: ${ones} plus ${ones} equals ${ones * 2}. Add those two numbers together!`
        : `Hint: Think of two equal groups of ${a}. Count them all together!`;
    } else if (aOnes + b === 10) {
      hint = `Look at the ones: ${aOnes} + ${b} = 10! That finishes the next ten right after ${aTens}.`;
      hintSpeechText = `Hint: Look at the ones place. ${aOnes} plus ${b} equals ten! Combine ${aTens} and ten to reach the next friendly ten!`;
    } else if (regroups) {
      const leftover = b - needToTen;
      const nextTen = aTens + 10;
      hint = `Bridge to ${nextTen}: take ${needToTen} from ${b} to turn ${a} into ${nextTen}. Then add the leftover ${leftover}!`;
      hintSpeechText = `Hint: Bridge to ${nextTen}! Take ${needToTen} from ${b} so ${a} becomes ${nextTen}. Now you have ${leftover} left. Add ${nextTen} plus ${leftover}.`;
    } else {
      const tensCount = Math.floor(a / 10);
      const tensLabel = tensCount === 1 ? '1 ten' : `${tensCount} tens`;
      hint = `Keep the ${aTens} (${tensLabel}). Add the ones: ${aOnes} + ${b} = ${aOnes + b}. Put them together!`;
      hintSpeechText = `Hint: Keep the ${tensLabel}, which is ${aTens}. Add the ones: ${aOnes} plus ${b} equals ${aOnes + b}. Now put ${aTens} and ${aOnes + b} together!`;
    }
  }

  return makeQ({
    worldId,
    index,
    a,
    b,
    answer: total,
    kind: a === b ? 'doubles' : 'sum',
    prompt,
    speechText,
    hint,
    hintSpeechText: hintSpeechText || `Hint: ${hint.replace(/\+/g, 'plus').replace(/=/g, 'equals')}`,
    visual: visual || (a === b ? 'doubles' : regroups ? 'tenframe' : 'base10'),
  });
}

function makeMissingQ(worldId, index, a, total) {
  const missing = total - a;
  const prompt = `${a} + ? = ${total}`;
  const speechText = `Question ${index + 1}. ${a} plus what number equals ${total}?`;
  const hint = `Start at ${a} and count forward to ${total}. How many steps did you jump?`;
  const hintSpeechText = `Hint: Start at ${a} and count forward until you reach ${total}. The number of jumps is the missing addend!`;
  return makeQ({
    worldId,
    index,
    a,
    b: missing,
    answer: missing,
    kind: 'missing',
    prompt,
    speechText,
    hint,
    hintSpeechText,
    visual: 'missing',
  });
}

export const PRACTICE_WORLDS = [
  {
    id: 1,
    name: 'Counting On Meadow',
    subtitle: 'Easy additions up to 30',
    icon: '🌱',
    color: '#10B981',
    accent: '#6EE7B7',
    introSpeech: 'World 1: Counting On Meadow! Let us practice easy two-digit plus one-digit additions by counting on!',
    questions: [
      makeAddQ(1, 0, 10, 4, 'sum'),
      makeAddQ(1, 1, 11, 5, 'find-sum'),
      makeAddQ(1, 2, 12, 3, 'sum'),
      makeAddQ(1, 3, 13, 6, 'combine'),
      makeAddQ(1, 4, 14, 2, 'sum'),
      makeAddQ(1, 5, 15, 4, 'find-sum'),
      makeAddQ(1, 6, 16, 3, 'sum'),
      makeAddQ(1, 7, 20, 7, 'combine'),
      makeAddQ(1, 8, 21, 5, 'sum'),
      makeAddQ(1, 9, 22, 6, 'find-sum'),
    ],
  },
  {
    id: 2,
    name: 'Sunny Tens Trail',
    subtitle: 'Keep tens, add ones (up to 60)',
    icon: '☀️',
    color: '#F59E0B',
    accent: '#FCD34D',
    introSpeech: 'World 2: Sunny Tens Trail! Keep the tens safe and add the ones digits together!',
    questions: [
      makeAddQ(2, 0, 23, 4, 'sum'),
      makeAddQ(2, 1, 24, 5, 'find-sum'),
      makeAddQ(2, 2, 30, 8, 'combine'),
      makeAddQ(2, 3, 31, 7, 'sum'),
      makeAddQ(2, 4, 32, 5, 'find-sum'),
      makeAddQ(2, 5, 34, 4, 'combine'),
      makeAddQ(2, 6, 40, 6, 'sum'),
      makeAddQ(2, 7, 42, 7, 'find-sum'),
      makeAddQ(2, 8, 43, 5, 'combine'),
      makeAddQ(2, 9, 51, 8, 'sum'),
    ],
  },
  {
    id: 3,
    name: 'Mighty Ones Jungle',
    subtitle: 'No-regrouping mastery (up to 99)',
    icon: '🌴',
    color: '#22C55E',
    accent: '#86EFAC',
    introSpeech: 'World 3: Mighty Ones Jungle! Tackle bigger numbers up to ninety-nine without regrouping!',
    questions: [
      makeAddQ(3, 0, 52, 6, 'sum'),
      makeAddQ(3, 1, 54, 4, 'find-sum'),
      makeAddQ(3, 2, 61, 8, 'combine'),
      makeAddQ(3, 3, 63, 5, 'sum'),
      makeAddQ(3, 4, 70, 9, 'find-sum'),
      makeAddQ(3, 5, 72, 6, 'combine'),
      makeAddQ(3, 6, 75, 4, 'sum'),
      makeAddQ(3, 7, 81, 7, 'find-sum'),
      makeAddQ(3, 8, 84, 5, 'combine'),
      makeAddQ(3, 9, 92, 6, 'sum'),
    ],
  },
  {
    id: 4,
    name: 'Make-a-Ten Lagoon',
    subtitle: 'Land cleanly on friendly tens!',
    icon: '🌊',
    color: '#06B6D4',
    accent: '#67E8F9',
    introSpeech: 'World 4: Make-a-Ten Lagoon! Use number bonds to ten to reach friendly round numbers like twenty, thirty, and fifty!',
    questions: [
      makeAddQ(4, 0, 17, 3, 'make-ten'),
      makeAddQ(4, 1, 18, 2, 'make-ten'),
      makeAddQ(4, 2, 26, 4, 'make-ten'),
      makeAddQ(4, 3, 29, 1, 'make-ten'),
      makeAddQ(4, 4, 35, 5, 'make-ten'),
      makeAddQ(4, 5, 44, 6, 'make-ten'),
      makeAddQ(4, 6, 53, 7, 'make-ten'),
      makeAddQ(4, 7, 62, 8, 'make-ten'),
      makeAddQ(4, 8, 71, 9, 'make-ten'),
      makeAddQ(4, 9, 85, 5, 'make-ten'),
    ],
  },
  {
    id: 5,
    name: 'Doubles Peak',
    subtitle: 'Fast mental doubles power!',
    icon: '⛰️',
    color: '#8B5CF6',
    accent: '#C4B5FD',
    introSpeech: 'World 5: Doubles Peak! When both numbers match, double them super fast in your head!',
    questions: [
      makeAddQ(5, 0, 6, 6, 'double'),
      makeAddQ(5, 1, 7, 7, 'double'),
      makeAddQ(5, 2, 8, 8, 'double'),
      makeAddQ(5, 3, 9, 9, 'double'),
      makeAddQ(5, 4, 11, 11, 'double'),
      makeAddQ(5, 5, 12, 12, 'double'),
      makeAddQ(5, 6, 14, 14, 'double'),
      makeAddQ(5, 7, 15, 15, 'double'),
      makeAddQ(5, 8, 16, 16, 'double'),
      makeAddQ(5, 9, 25, 25, 'double'),
    ],
  },
  {
    id: 6,
    name: 'Bridge-to-Ten Canyon',
    subtitle: 'Cross the ten with regrouping!',
    icon: '🏜️',
    color: '#F97316',
    accent: '#FDBA74',
    introSpeech: 'World 6: Bridge-to-Ten Canyon! Break the small number apart to make the next ten first, then add what is left!',
    questions: [
      makeAddQ(6, 0, 18, 4, 'make-ten'),
      makeAddQ(6, 1, 19, 6, 'sum'),
      makeAddQ(6, 2, 27, 5, 'combine'),
      makeAddQ(6, 3, 28, 6, 'find-sum'),
      makeAddQ(6, 4, 29, 3, 'sum'),
      makeAddQ(6, 5, 36, 7, 'make-ten'),
      makeAddQ(6, 6, 37, 5, 'combine'),
      makeAddQ(6, 7, 38, 4, 'sum'),
      makeAddQ(6, 8, 39, 8, 'find-sum'),
      makeAddQ(6, 9, 45, 7, 'sum'),
    ],
  },
  {
    id: 7,
    name: 'Carryover Castle',
    subtitle: 'Big regrouping challenges to 99',
    icon: '🏰',
    color: '#EC4899',
    accent: '#F9A8D4',
    introSpeech: 'World 7: Carryover Castle! Master regrouping with bigger two-digit numbers all the way up to ninety-nine!',
    questions: [
      makeAddQ(7, 0, 48, 6, 'sum'),
      makeAddQ(7, 1, 49, 4, 'find-sum'),
      makeAddQ(7, 2, 56, 6, 'combine'),
      makeAddQ(7, 3, 57, 8, 'sum'),
      makeAddQ(7, 4, 64, 9, 'find-sum'),
      makeAddQ(7, 5, 68, 7, 'combine'),
      makeAddQ(7, 6, 73, 8, 'sum'),
      makeAddQ(7, 7, 79, 5, 'find-sum'),
      makeAddQ(7, 8, 86, 7, 'combine'),
      makeAddQ(7, 9, 88, 5, 'sum'),
    ],
  },
  {
    id: 8,
    name: 'Story Village',
    subtitle: 'Fun word problems with Leo!',
    icon: '🏘️',
    color: '#EF4444',
    accent: '#FCA5A5',
    introSpeech: 'World 8: Story Village! Read and listen carefully to Leo and his friends to solve each addition story!',
    questions: [
      makeQ({
        worldId: 8, index: 0, a: 23, b: 6,
        prompt: 'Leo has 23 apples and picks 6 more. How many apples does he have?',
        speechText: 'Question 1. Leo has 23 apples and picks 6 more. How many apples does he have?',
        hint: 'Start at 23 and add the ones: 3 + 6 = 9. Put 20 and 9 together!',
        hintSpeechText: 'Hint: Start at 23 and add the ones. Three plus six equals nine. Now put 20 and nine together!',
      }),
      makeQ({
        worldId: 8, index: 1, a: 19, b: 7,
        prompt: 'Mia collected 19 gems and found 7 more. How many gems in total?',
        speechText: 'Question 2. Mia collected 19 gems and found 7 more. How many gems does she have in total?',
        hint: 'Move 1 gem from 7 to turn 19 into 20. Then add the remaining 6!',
        hintSpeechText: 'Hint: Take one gem from seven to turn 19 into 20. That leaves six gems. Now add 20 plus six!',
        visual: 'tenframe',
      }),
      makeQ({
        worldId: 8, index: 2, a: 29, b: 3,
        prompt: '29 frogs sat on a log, and 3 more hopped on. How many frogs now?',
        speechText: 'Question 3. Twenty-nine frogs sat on a log, and three more hopped on. How many frogs are there now?',
        hint: '29 needs 1 to make 30. Take 1 from 3, leaving 2. Now add 30 + 2!',
        hintSpeechText: 'Hint: 29 needs just one to reach 30. Take one from three, leaving two. Now add 30 plus two!',
        visual: 'tenframe',
      }),
      makeQ({
        worldId: 8, index: 3, a: 34, b: 5,
        prompt: 'Sam read 34 pages yesterday and 5 pages today. How many pages altogether?',
        speechText: 'Question 4. Sam read 34 pages yesterday and 5 pages today. How many pages did he read altogether?',
        hint: 'Keep the 30. Add the ones: 4 + 5 = 9.',
        hintSpeechText: 'Hint: Keep the 30 safe and add the ones. Four plus five equals nine. Put them together!',
      }),
      makeQ({
        worldId: 8, index: 4, a: 48, b: 5,
        prompt: 'A baker baked 48 muffins, then 5 more. How many muffins are there?',
        speechText: 'Question 5. A baker baked 48 muffins, and then baked 5 more. How many muffins are there in all?',
        hint: 'Bridge to 50! 48 + 2 = 50, plus 3 more left over.',
        hintSpeechText: 'Hint: Bridge to 50! Take two from five to turn 48 into 50. Then add the leftover three!',
        visual: 'tenframe',
      }),
      makeQ({
        worldId: 8, index: 5, a: 52, b: 8,
        prompt: 'Leo had 52 stickers and won 8 more. How many stickers does Leo have?',
        speechText: 'Question 6. Leo had 52 stickers and won 8 more. How many stickers does Leo have now?',
        hint: 'Look at the ones: 2 + 8 = 10! Now add 50 + 10!',
        hintSpeechText: 'Hint: Look at the ones place. Two plus eight makes ten! Now add 50 plus ten!',
        visual: 'tenframe',
      }),
      makeQ({
        worldId: 8, index: 6, a: 15, b: 15,
        prompt: 'Two baskets each hold 15 berries. How many berries are there in all?',
        speechText: 'Question 7. Two baskets each hold 15 berries. How many berries are there in all?',
        hint: 'Use Doubles! Double 10 is 20, double 5 is 10. Now add 20 + 10!',
        hintSpeechText: 'Hint: Use Doubles! Double ten is 20, and double five is ten. Now add 20 plus ten!',
        visual: 'doubles',
      }),
      makeQ({
        worldId: 8, index: 7, a: 67, b: 4,
        prompt: 'There are 67 stars in the sky and 4 more appear. How many stars now?',
        speechText: 'Question 8. There are 67 stars in the sky, and four more appear. How many stars are there now?',
        hint: '67 needs 3 to make 70. Take 3 from 4, leaving 1. Now add 70 + 1!',
        hintSpeechText: 'Hint: 67 needs three to make 70. Take three from four, leaving one. Now add 70 plus one!',
        visual: 'tenframe',
      }),
      makeQ({
        worldId: 8, index: 8, a: 74, b: 6,
        prompt: 'A train has 74 passengers and 6 more board. How many passengers are on the train?',
        speechText: 'Question 9. A train has 74 passengers and six more board. How many passengers are on the train?',
        hint: '4 + 6 = 10! Add that ten to 70 to find the next friendly ten.',
        hintSpeechText: 'Hint: Four plus six makes ten! Add that ten to 70 to reach the next friendly ten!',
        visual: 'tenframe',
      }),
      makeQ({
        worldId: 8, index: 9, a: 83, b: 9,
        prompt: 'Kai collected 83 shells and found 9 more on the beach. How many shells?',
        speechText: 'Question 10. Kai collected 83 shells and found nine more on the beach. How many shells does Kai have?',
        hint: 'Add 10 to 83 to get 93, then step back 1 because we only added 9!',
        hintSpeechText: 'Hint: Adding nine is super easy! Add ten to 83 to get 93, then step back one!',
        visual: 'tenframe',
      }),
    ],
  },
  {
    id: 9,
    name: 'Mystery Chest Cavern',
    subtitle: 'Find the missing hidden addend!',
    icon: '🧰',
    color: '#A855F7',
    accent: '#D8B4FE',
    introSpeech: 'World 9: Mystery Chest Cavern! A sneaky number is hiding in the chest. Count up to discover what is inside!',
    questions: [
      makeMissingQ(9, 0, 12, 16),
      makeMissingQ(9, 1, 15, 20),
      makeMissingQ(9, 2, 23, 28),
      makeMissingQ(9, 3, 28, 30),
      makeMissingQ(9, 4, 34, 39),
      makeMissingQ(9, 5, 42, 50),
      makeMissingQ(9, 6, 48, 53),
      makeMissingQ(9, 7, 56, 62),
      makeMissingQ(9, 8, 63, 70),
      makeMissingQ(9, 9, 79, 85),
    ],
  },
  {
    id: 10,
    name: 'Grand Champion Arena',
    subtitle: 'Master mix of every strategy!',
    icon: '👑',
    color: '#EAB308',
    accent: '#FDE047',
    introSpeech: 'World 10: Grand Champion Arena! Use every strategy you learned — doubles, make a ten, missing addends, and regrouping — to become an Addition Champion!',
    questions: [
      makeAddQ(10, 0, 18, 18, 'double'),
      makeAddQ(10, 1, 35, 35, 'double'),
      makeAddQ(10, 2, 47, 6, 'make-ten'),
      makeAddQ(10, 3, 58, 7, 'find-sum'),
      makeAddQ(10, 4, 66, 8, 'combine'),
      makeAddQ(10, 5, 77, 5, 'sum'),
      makeAddQ(10, 6, 81, 9, 'make-ten'),
      makeMissingQ(10, 7, 84, 92),
      makeQ({
        worldId: 10, index: 8, a: 89, b: 6,
        prompt: 'Leo scored 89 points and won 6 bonus points. What is his total score?',
        speechText: 'Question 9. Leo scored 89 points and won six bonus points. What is his total score?',
        hint: '89 needs 1 to reach 90. Take 1 from 6, leaving 5. Now add 90 + 5!',
        hintSpeechText: 'Hint: 89 needs one to reach 90. Take one from six, leaving five. Now add 90 plus five!',
        visual: 'tenframe',
      }),
      makeAddQ(10, 9, 91, 8, 'sum'),
    ],
  },
];

export const TOTAL_PRACTICE_QUESTIONS = PRACTICE_WORLDS.reduce((sum, w) => sum + w.questions.length, 0);
