// Shared narration scripts for non-practice phases and simulations.
// Kept in a single module so UI text, audio IDs, and ElevenLabs generation stay 1:1 synchronized.

export const PHASE_AUDIO_SCRIPTS = [
  // Welcome
  {
    id: 'welcome',
    text: 'Welcome to Adding 1-Digit and 2-Digit Numbers! Join Leo the Lion to learn amazing addition strategies and solve problems super fast in your head!',
  },

  // Wonder (interactive reveal: question first, then reveal!)
  {
    id: 'wonder_question',
    text: 'The Magic Stones Mystery! Look closely at the magic stones: nineteen blue stones, and six red stones. How can we add them together super fast in our head?',
  },
  {
    id: 'wonder_reveal',
    text: 'We can Make a Twenty! Move one red stone to the nineteen blue stones to make a full twenty. Now we have five red stones left. Twenty plus five equals twenty-five!',
  },

  // Story
  {
    id: 'story_0',
    text: 'Leo the Lion is practicing for the Grand Addition Tournament! He wants to solve addition problems super fast in his head.',
  },
  {
    id: 'story_1',
    text: 'First strategy: Doubles! When you add two of the same number, just double it! Six blue gems plus six blue gems equals twelve gems right away!',
  },
  {
    id: 'story_2',
    text: 'Next is the Make a Ten trick! To add eight green gems and five pink gems, move two pink gems to the eight to make a perfect ten!',
  },
  {
    id: 'story_3',
    text: 'Now Leo has a full ten and three pink gems left over. Ten plus three equals thirteen! Hooray, Leo is an Addition Master!',
  },

  // Reflect
  {
    id: 'reflect_prompt',
    text: 'Case closed! Leo the Lion wants to know: What is your favorite addition strategy, and how did it help you solve problems faster?',
  },
  {
    id: 'reflect_saved',
    text: 'Great job! Your detective journal is saved. You are an Addition Champion!',
  },

  // Shared feedback
  { id: 'correct', text: 'Awesome job! That is correct!' },
  { id: 'wrong', text: 'Good try! Tap the hint button or try another answer.' },
  { id: 'world_complete', text: 'Hooray! You completed this world and earned your stars!' },
];

export const SIMULATION_AUDIO_SCRIPTS = [
  // Station 1: Make a Ten Blocks
  {
    id: 'sim_st1_r1',
    text: 'Station 1: Make a Ten Blocks. You have eight blue blocks and five red blocks. Tap the red blocks to move two of them and fill the ten frame!',
  },
  {
    id: 'sim_st1_r2',
    text: 'Round two! You have nine blue blocks and four red blocks. Tap a red block to move one over and make a full ten!',
  },
  {
    id: 'sim_st1_hint',
    text: 'Count the empty slots in the blue box. Tap that many red blocks to make ten, then add the leftover red blocks!',
  },

  // Station 2: Number Line Jumps
  {
    id: 'sim_st2_r1',
    text: 'Station 2: Number Line Jumps. Start at twelve and jump forward five steps. Tap the number where the frog lands!',
  },
  {
    id: 'sim_st2_r2',
    text: 'Round two! Start at twenty-four and jump forward four steps. Tap the number where the frog lands!',
  },
  {
    id: 'sim_st2_hint',
    text: 'Count forward one hop at a time from the frog starting number!',
  },

  // Station 3: Doubles Mirror
  {
    id: 'sim_st3_r1',
    text: 'Station 3: Doubles Mirror. There are six apples on the left. Tap the glowing mirror to double them and find six plus six!',
  },
  {
    id: 'sim_st3_r2',
    text: 'Round two! There are eight donuts on the left. Tap the glowing mirror to double them and find eight plus eight!',
  },
  {
    id: 'sim_st3_hint',
    text: 'Tap the glowing blue mirror in the middle to make an exact twin group on the right side!',
  },

  // Station 4: Balance Scale
  {
    id: 'sim_st4_r1',
    text: 'Station 4: Balance Scale. The left side weighs fourteen. The right side has ten. Choose the missing number to make both sides equal!',
  },
  {
    id: 'sim_st4_r2',
    text: 'Round two! The left side weighs twenty-five. The right side has twenty. Choose the missing number to balance the scale!',
  },
  {
    id: 'sim_st4_hint',
    text: 'Count up from the number on the right until you reach the number on the left!',
  },

  // Station 5: Hidden Addend
  {
    id: 'sim_st5_r1',
    text: 'Station 5: Hidden Addend. There are twenty gems in total, and you can see fifteen. Pick how many gems are hiding inside the treasure chest!',
  },
  {
    id: 'sim_st5_r2',
    text: 'Round two! There are thirty-five gems in total, and you can see thirty. Pick how many gems are hiding inside the treasure chest!',
  },
  {
    id: 'sim_st5_hint',
    text: 'Start at the number you can see and count up to the total. That number is hiding in the chest!',
  },

  // Station 6: Monster Diner
  {
    id: 'sim_st6_r1',
    text: 'Station 6: Monster Diner. Our friendly monster ate forty-two cookies and wants fifty in total. Tap the cookie plate that reaches fifty!',
  },
  {
    id: 'sim_st6_r2',
    text: 'Round two! The monster ate sixty-three cookies and wants seventy in total. Tap the cookie plate that reaches seventy!',
  },
  {
    id: 'sim_st6_hint',
    text: 'Think of number bonds to ten! Look at the ones digit and see how many more make the next ten.',
  },

  // Station 7: Base Ten Blocks (Splitting Numbers)
  {
    id: 'sim_st7_r1',
    text: 'Station 7: Base Ten Blocks. Build the number thirty-five by tapping the plus ten and plus one buttons!',
  },
  {
    id: 'sim_st7_r2',
    text: 'Round two! Build the number fifty-two by tapping the plus ten and plus one buttons!',
  },
  {
    id: 'sim_st7_hint',
    text: 'The first digit tells you how many tens rods to add, and the second digit tells you how many ones cubes to add!',
  },

  // Station 8: Ten Frames (Make a Ten)
  {
    id: 'sim_st8_r1',
    text: 'Station 8: Ten Frames. Let us solve eight plus six! Tap the empty glowing slots in the first frame to move dots from the second frame and make ten!',
  },
  {
    id: 'sim_st8_r2',
    text: 'Round two! Let us solve nine plus five! Tap the empty glowing slot in the first frame to move a dot over and make ten!',
  },
  {
    id: 'sim_st8_hint',
    text: 'Fill the empty circles in the first frame to make a full ten, then count how many red dots are left!',
  },
];
