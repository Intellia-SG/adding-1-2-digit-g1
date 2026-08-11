import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, BookOpen, FlaskConical, Gamepad2, BookMarked, 
  ArrowRight, ArrowLeft, Trophy, Star, Sparkles, 
  Volume2, VolumeX, ShieldAlert, ShieldCheck, Crown, Check, AlertCircle, Home
} from 'lucide-react';

// Global audio tracking variables
let currentAudio = null;
let isAudioMuted = false;
let lastPlayedFileKey = null;

const playAudio = (fileKey) => {
  lastPlayedFileKey = fileKey;
  if (isAudioMuted) return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  currentAudio = new Audio(`/audio/${fileKey}.mp3`);
  currentAudio.play().catch(e => console.log('Audio play blocked:', e));
};

const stopAudio = () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
};

const PHASES = ["welcome", "wonder", "story", "simulate", "play", "reflect"];

// STATIC_QUESTIONS mapping strictly to generate-audio.js
const STATIC_QUESTIONS = [
  {
    id: "q1",
    type: "COMPARE_TWO",
    prompt: "Compare 34 and 67. Which symbol goes in the box?",
    numbers: [34, 67],
    options: [">", "<", "="],
    correctAnswer: "<",
    hint: "Compare the tens place first. 3 tens is less than 6 tens.",
    explanation: "34 is less than 67 because 3 tens is smaller than 6 tens."
  },
  {
    id: "q2",
    type: "IDENTIFY_GREATEST",
    prompt: "Which number is the greatest among 88, 14, 33, and 61?",
    numbers: [88, 14, 33, 61],
    options: ["88", "14", "33", "61"],
    correctAnswer: "88",
    hint: "Compare the tens place. 8 tens is the largest.",
    explanation: "88 is the greatest because it has 8 tens, which is more than any other number in the list."
  },
  {
    id: "q3",
    type: "IDENTIFY_SMALLEST",
    prompt: "Which number is the smallest among 91, 56, 38, and 72?",
    numbers: [91, 56, 38, 72],
    options: ["91", "56", "38", "72"],
    correctAnswer: "38",
    hint: "Look at the tens place. 3 tens is the smallest.",
    explanation: "38 is the smallest because it has only 3 tens, which is fewer than 5, 7, or 9 tens."
  },
  {
    id: "q4",
    type: "ORDERING",
    prompt: "Arrange these numbers in ascending order from smallest to greatest: 12, 23, 45, 67.",
    numbers: [12, 23, 45, 67],
    correctAnswer: [12, 23, 45, 67],
    hint: "Start with the smallest number (12) and place the next smallest.",
    explanation: "The correct ascending order is 12, 23, 45, and then 67."
  },
  {
    id: "q5",
    type: "ORDERING",
    prompt: "Arrange these numbers in descending order from greatest to smallest: 95, 77, 44, 30.",
    numbers: [95, 77, 44, 30],
    correctAnswer: [95, 77, 44, 30],
    hint: "Start with the largest number (95) and go down.",
    explanation: "The correct descending order is 95, 77, 44, and then 30."
  },
  {
    id: "q6",
    type: "WORD_PROBLEM",
    prompt: "Alex has 45 glowing apples. John has 12. Who has more apples?",
    options: ["Alex", "John"],
    correctAnswer: "Alex",
    hint: "Compare the two quantities: 45 and 12. Which is larger?",
    explanation: "Alex has more apples because 45 is greater than 12."
  },
  {
    id: "q7",
    type: "COMPARE_TWO",
    prompt: "Compare 76 and 76. Which symbol goes in the box?",
    numbers: [76, 76],
    options: [">", "<", "="],
    correctAnswer: "=",
    hint: "Both numbers have the same number of tens and ones.",
    explanation: "76 is equal to 76 because both numbers are exactly the same."
  },
  {
    id: "q8",
    type: "IDENTIFY_GREATEST",
    prompt: "Which number is the greatest among 63, 28, 84, and 47?",
    numbers: [63, 28, 84, 47],
    options: ["63", "28", "84", "47"],
    correctAnswer: "84",
    hint: "Compare the tens: 8 tens is larger than 6, 2, or 4 tens.",
    explanation: "84 is the greatest because it has 8 tens."
  },
  {
    id: "q9",
    type: "IDENTIFY_SMALLEST",
    prompt: "Which number is the smallest among 5, 99, 41, and 17?",
    numbers: [5, 99, 41, 17],
    options: ["5", "99", "41", "17"],
    correctAnswer: "5",
    hint: "Single-digit numbers are always smaller than double-digit numbers.",
    explanation: "5 is the smallest because it has 0 tens, while the others have at least 1 ten."
  },
  {
    id: "q10",
    type: "ORDERING",
    prompt: "Arrange these numbers in ascending order from smallest to greatest: 9, 28, 41, 63.",
    numbers: [9, 28, 41, 63],
    correctAnswer: [9, 28, 41, 63],
    hint: "Find the smallest first (9), followed by 28, 41, and 63.",
    explanation: "The correct ascending order is 9, 28, 41, and then 63."
  },
  {
    id: "q11",
    type: "ORDERING",
    prompt: "Arrange these numbers in descending order from greatest to smallest: 84, 53, 36, 9.",
    numbers: [84, 53, 36, 9],
    correctAnswer: [84, 53, 36, 9],
    hint: "Start with the largest (84) and arrange down to the smallest (9).",
    explanation: "The correct descending order is 84, 53, 36, and then 9."
  },
  {
    id: "q12",
    type: "WORD_PROBLEM",
    prompt: "John found a treasure box with 54 coins, and Alex found 45. Who found more coins?",
    options: ["John", "Alex"],
    correctAnswer: "John",
    hint: "Compare 54 and 45. Which number is larger?",
    explanation: "John found more coins because 54 is greater than 45."
  }
];

export default function App() {
  useEffect(() => {
    // Preload heavy images
    const imagesToPreload = ["/story1.png", "/story2.png", "/story3.png"];
    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);
  const [phase, setPhase] = useState("welcome");
  const [muted, setMuted] = useState(false);
  const [playScore, setPlayScore] = useState({ correct: 0, total: 20, xp: 0 });

  const phaseIndex = PHASES.indexOf(phase);

  const handleNext = () => {
    if (phaseIndex < PHASES.length - 1) {
      setPhase(PHASES[phaseIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (phaseIndex > 0) {
      setPhase(PHASES[phaseIndex - 1]);
    }
  };

  const toggleMute = () => {
    isAudioMuted = !isAudioMuted;
    setMuted(isAudioMuted);
    if (isAudioMuted) {
      stopAudio();
    } else {
      if (lastPlayedFileKey) {
        if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
        currentAudio = new Audio(`/audio/${lastPlayedFileKey}.mp3`);
        currentAudio.play().catch(e=>console.log(e));
      }
    }
  };

  

  useEffect(() => { return () => stopAudio(); }, [phase]);

  return (
    <>
      <div className="floating-numbers">
         <div className="floating-number" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>{'>'}</div>
         <div className="floating-number" style={{ top: '30%', right: '20%', animationDelay: '2s' }}>{'<'}</div>
         <div className="floating-number" style={{ bottom: '20%', left: '30%', animationDelay: '4s' }}>{'='}</div>
         <div className="floating-number" style={{ bottom: '40%', right: '10%', animationDelay: '6s' }}>99</div>
      </div>
      <div className="app-container">
        {/* Audio Mute Button */}
        <button 
          onClick={toggleMute} 
          className="audio-toggle-btn"
          aria-label="Toggle audio mute"
        >
          {muted ? <VolumeX className="w-6 h-6 text-red-400" /> : <Volume2 className="w-6 h-6 text-white" />}
        </button>

        {/* Home Button */}
        {phase !== "welcome" && (
          <button className="home-btn" onClick={() => { stopAudio(); setPhase("welcome"); }}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {phase !== "welcome" && (
          <div className="journey-bar">
            {[
              { id: "wonder", label: "Wonder", icon: "🔍" },
              { id: "story", label: "Story", icon: "📖" },
              { id: "simulate", label: "Simulate", icon: "🧪" },
              { id: "play", label: "Practice", icon: "🎮" },
              { id: "reflect", label: "Reflect", icon: "📓" }
            ].map((step, idx) => {
              const isActive = phase === step.id;
              const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
              return (
                <div key={step.id} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isPast ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isPast ? '✓' : step.icon}</div>
                    <div className="journey-step-label">{step.label}</div>
                  </div>
                  {idx < 4 && (
                    <div className={`journey-connector ${PHASES.indexOf(phase) > PHASES.indexOf(step.id) ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Main app content frame */}
        <AnimatePresence mode="wait">
          {phase === "welcome" && <WelcomeScreen onStart={handleNext} />}
          {phase === "wonder" && <WonderPhase onNext={handleNext} onBack={() => setPhase("welcome")} />}
          {phase === "story" && <StoryPhase onNext={handleNext} onBack={() => setPhase("wonder")} />}
          {phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} />}
          {phase === "play" && <PracticePhase onComplete={(results) => { setPlayScore(results); handleNext(); }} onBack={() => setPhase("simulate")} />}
          {phase === "reflect" && <ReflectPhase score={playScore} onRestart={() => setPhase("welcome")} onBack={() => setPhase("play")} />}
        </AnimatePresence>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                WELCOME SCREEN                              */
/* -------------------------------------------------------------------------- */
function WelcomeScreen({ onStart }) {
  const [learningStarted, setLearningStarted] = useState(false);
  return (
    <div className="intro-screen">
      <div className="intro-badge">✨ · Grade 1 Maths</div>
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Comparing</span>{' '}
        <span style={{ color: 'var(--text-primary)' }}>& Ordering Numbers</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: 4, fontFamily: 'var(--font-display)' }}>
        Lesson 1.3 · Compare and order numbers within 100
      </p>

      <div className="mascot-container">
        <div className="mascot">🤖</div>
        <div className="speech-bubble">
          Let's compare and order numbers! 🔍
        </div>
      </div>

      <p className="intro-desc">
        Help explorer <strong style={{ color: 'var(--gold)' }}>John</strong> cross the magic river by learning to compare numbers and order path flags!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "A jungle mystery" },
            { icon: "📖", label: "Story", desc: "Hear the tale" },
            { icon: "🧪", label: "Simulate", desc: "Sandbox play" },
            { icon: "🎮", label: "Practice", desc: "Quiz challenges" },
            { icon: "📓", label: "Reflect", desc: "Journal log" }
          ].map((p, i, arr) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < arr.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {!learningStarted ? (
        <button className="btn btn-primary btn-lg intro-start-btn" onClick={() => { stopAudio(); playAudio("welcome"); setLearningStarted(true); }}>
          Start Learning
        </button>
      ) : (
        <button className="btn btn-primary btn-lg intro-start-btn" style={{ marginTop: '20px' }} onClick={() => { stopAudio(); onStart(); }}>
          🚀 Begin Your Journey!
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                1. WONDER PHASE                             */
/* -------------------------------------------------------------------------- */
function WonderPhase({ onNext, onBack }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // The user requested: "enter hote hi us page ki voice sunai deni chaiye"
    playAudio("wonder_fixed");
    const t1 = setTimeout(() => setStage(1), 1000);
    const t2 = setTimeout(() => setStage(2), 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleDiscover = () => {
    stopAudio();
    setTimeout(() => onNext(), 500);
  };

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="wonder-particle" style={{
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`, animationDuration: `${8 + Math.random() * 12}s`,
            fontSize: `${1.2 + Math.random() * 1.5}rem`,
          }}>✨</span>
        ))}
      </div>
      <div className="wonder-content">
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>
        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`} style={{ marginBottom: '24px' }}>
          <div className="mascot thinking">🤖</div>
        </div>
        
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`} style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
          <div className="wonder-emoji" style={{ fontSize: '3.5rem', marginBottom: '15px' }}>🌴🐅🦍</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.8rem', lineHeight: '1.5', color: '#fff', textAlign: 'center' }}>
            Welcome to the magical Math Jungle! 🌴✨ Let's learn how to compare numbers, and find the greatest and smallest! 🐘🐆 Are you ready to put them in order? 🔢🚀
          </h2>
        </div>
        
        <button className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`} onClick={handleDiscover} id="discover-btn" style={{ marginTop: '30px' }}>
          <span className="wonder-btn-sparkle">📖</span>
          Go to Story Phase →
        </button>
        <div style={{ marginTop: '30px' }}>
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                2. STORY PHASE                              */
/* -------------------------------------------------------------------------- */
function StoryPhase({ onNext, onBack }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "The Jungle Doors",
      text: "John walked into the jungle and found two giant doors. One had 54 and the other had 45.",
      audio: "story1",
      image: "/story1.png",
    },
    {
      title: "The Clue Sign",
      text: "A sign in front of the doors said 'Choose the greatest number' to unlock the magic pathway.",
      audio: "story2",
      image: "/story2.png",
    },
    {
      title: "Jungle Treasure",
      text: "He chose 54 and the magic doors opened to reveal a sparkling golden treasure!",
      audio: "story3",
      image: "/story3.png",
    }
  ];

  useEffect(() => {
    stopAudio();
    playAudio(steps[step].audio);
  }, [step]);

  return (
    <div className="story-phase w-full flex flex-col items-center">
      <div className="story-card shadow-2xl" style={{ width: "100%", maxWidth: "1000px", minHeight: "500px", background: "#1d1f3b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "24px", display: "flex", overflow: "hidden", flexDirection: "row" }}>
        
        {/* Left Side: Image area */}
        <div style={{ flex: 1, position: "relative", background: "#090a15", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <img src={steps[step].image} alt={steps[step].title} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "80px", background: "linear-gradient(to left, #1d1f3b, transparent)" }} />
          
        </div>

        {/* Right Side: Content area */}
        <div style={{ flex: 1, padding: "40px", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "left", zIndex: 10, fontSize: "1.5rem" }}>
          <motion.h2 
            key={`title-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display font-black text-[#ffb703] mb-6 drop-shadow-md" style={{ fontSize: "3rem" }}
          >
            {steps[step].title}
          </motion.h2>

          <motion.p 
            key={`text-${step}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white/90 font-medium" style={{ fontSize: "1.8rem", lineHeight: "1.6" }}
          >
            {steps[step].text}
          </motion.p>
        </div>

      </div>

      {/* Nav */}
      <div className="flex justify-between w-full max-w-6xl mt-8 px-4 items-center">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline text-lg">← Back</button>
        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div key={i} className={`w-3 h-3 rounded-full transition-all ${i === step ? 'bg-[#ffb703] scale-125' : 'bg-white/20'}`} />
          ))}
        </div>
        <button 
          onClick={() => {
            stopAudio();
            if (step < steps.length - 1) setStep(step + 1);
            else onNext();
          }} 
          className="btn btn-primary text-lg"
        >
          {step < steps.length - 1 ? 'Next →' : 'To Sandbox →'}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               3. SIMULATE PHASE                            */
/* -------------------------------------------------------------------------- */
const STATIONS = [
  { id: 0, title: 'Compare Jungle', icon: '🦁' },
  { id: 1, title: 'Number Line', icon: '📏' },
  { id: 2, title: 'Ordering Train', icon: '🚂' },
  { id: 3, title: 'Croc Diner', icon: '🐊' },
  { id: 4, title: 'Balance Scale', icon: '⚖️' },
  { id: 5, title: 'Balloon Pop', icon: '🎈' },
];
function SimJungle({ onNext }) {
  const JUNGLE_ROUNDS = [
    { valA: 39, valB: 72 },
    { valA: 82, valB: 45 },
    { valA: 17, valB: 88 },
  ];
  const [round, setRound] = useState(0);
  const [selectedSign, setSelectedSign] = useState(null);
  const [checked, setChecked] = useState(null);
  
  const valA = JUNGLE_ROUNDS[round]?.valA || 39;
  const valB = JUNGLE_ROUNDS[round]?.valB || 72;
  const correctSign = valA > valB ? ">" : valA < valB ? "<" : "=";

  useEffect(() => {
    stopAudio();
    if (round === 0) playAudio("sim_jungle_intro");
    else if (round === 1) playAudio("sim_jungle_round2");
    else if (round === 2) playAudio("sim_jungle_round3");
  }, [round]);

  const handleSelect = (sign) => {
    if (checked === "correct" || checked === "complete") return;
    setSelectedSign(sign);
    if (sign === correctSign) {
      setChecked("correct");
      playAudio("correct");
    } else {
      setChecked("wrong");
      playAudio("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>🦁 Compare Jungle</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.2rem' }}>
        Select the correct comparison symbol to help John solve the jungle doors! Compare <strong style={{color:'var(--gold)'}}>{valA}</strong> and <strong style={{color:'var(--coral)'}}>{valB}</strong>.
      </p>

      {checked === "complete" ? (
        <div style={{ animation: 'bounceIn 0.5s' }}>
          <h2>Jungle Solved! 🎉</h2>
          <button className="btn btn-primary mt-4" onClick={onNext}>Next Station →</button>
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '30px', margin: '30px 0', flexWrap: 'wrap' }}>
          <div style={{ width: '120px', height: '150px', background: 'var(--bg-card)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--green)' }}>
            <span style={{ fontSize: '2rem' }}>🦁</span>
            <span style={{ fontSize: '3rem', fontWeight: 'bold' }}>{valA}</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {['>', '<', '='].map(sign => (
              <button key={sign} onClick={() => handleSelect(sign)} style={{ width: '60px', height: '60px', fontSize: '2rem', borderRadius: '12px', background: selectedSign === sign && checked === "correct" ? 'var(--green)' : selectedSign === sign && checked === "wrong" ? 'var(--coral)' : 'var(--bg-elevated)', color: '#fff', border: '2px solid rgba(255,255,255,0.2)', cursor: 'pointer' }}>
                {sign}
              </button>
            ))}
          </div>

          <div style={{ width: '120px', height: '150px', background: 'var(--bg-card)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--pink)' }}>
            <span style={{ fontSize: '2rem' }}>🐘</span>
            <span style={{ fontSize: '3rem', fontWeight: 'bold' }}>{valB}</span>
          </div>
        </div>
      )}

      {checked === "correct" && (
        <div style={{ marginTop: '20px' }}>
          <span style={{ color: 'var(--green)', fontSize: '1.2rem', fontWeight: 'bold' }}>Correct!</span>
          <br/>
          <button className="btn btn-primary mt-4" onClick={() => {
            if (round < JUNGLE_ROUNDS.length - 1) {
              setRound(round + 1); setChecked(null); setSelectedSign(null);
            } else setChecked("complete");
          }}>Next Round →</button>
        </div>
      )}
    </div>
  );
}

function SimNumberLine({ onNext }) {
  const [target] = useState(15);
  const [clickedVal, setClickedVal] = useState(null);
  const [score, setScore] = useState(null);

  useEffect(() => { stopAudio(); playAudio("sim_line_intro"); }, []);

  const handleLineClick = (e) => {
    if (score === "correct") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const guessedVal = Math.round(pct);
    setClickedVal(guessedVal);

    if (Math.abs(guessedVal - target) <= 5) {
      setScore("correct");
      playAudio("correct");
    } else {
      setScore("wrong");
      playAudio("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <div className="station-header"><h2>📏 Number Line Race</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.2rem' }}>
        Spot where <strong style={{color:'var(--gold)'}}>{target}</strong> fits on the number line! Tap to place your flag.
      </p>

      <div onClick={handleLineClick} style={{ position: 'relative', width: '100%', maxWidth: '600px', height: '80px', margin: '40px auto', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', cursor: 'pointer' }}>
        <div style={{ position: 'absolute', top: '50%', left: '5%', right: '5%', height: '6px', background: 'var(--accent)', transform: 'translateY(-50%)', borderRadius: '3px' }} />
        {[0, 20, 40, 60, 80, 100].map(n => (
          <div key={n} style={{ position: 'absolute', top: 0, bottom: 0, left: `${5 + (n/100)*90}%`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <div style={{ width: '2px', height: '15px', background: 'rgba(255,255,255,0.5)', marginTop: '20px' }} />
            <span style={{ color: '#fff', fontSize: '0.9rem', marginTop: '5px' }}>{n}</span>
          </div>
        ))}
        {clickedVal !== null && (
          <div style={{ position: 'absolute', left: `${5 + (clickedVal/100)*90}%`, top: '50%', transform: 'translate(-50%, -50%)', width: '24px', height: '24px', borderRadius: '50%', border: '2px solid #fff', background: score === 'correct' ? 'var(--green)' : 'var(--coral)', pointerEvents: 'none' }} />
        )}
      </div>

      {score === "correct" && (
        <div style={{ marginTop: '20px' }}>
          <span style={{ color: 'var(--green)', fontSize: '1.2rem', fontWeight: 'bold' }}>Spot on!</span>
          <br/>
          <button className="btn btn-primary mt-4" onClick={onNext}>Next Station →</button>
        </div>
      )}
    </div>
  );
}

function SimOrderingTrain({ onComplete }) {
  const [cards, setCards] = useState([58, 29, 71, 15]);
  const [placed, setPlaced] = useState([null, null, null, null]);
  const [selectedIdx, setSelectedIdx] = useState(null);

  useEffect(() => { stopAudio(); playAudio("sim_train_intro"); }, []);

  const handleCardClick = (idx) => { setSelectedIdx(idx); playAudio("click"); };
  const handleSlotClick = (idx) => {
    if (selectedIdx !== null && placed[idx] === null) {
      const newPlaced = [...placed];
      newPlaced[idx] = cards[selectedIdx];
      setPlaced(newPlaced);
      
      const newCards = [...cards];
      newCards[selectedIdx] = null;
      setCards(newCards);
      setSelectedIdx(null);
      playAudio("click");

      if (newPlaced.every(x => x !== null)) {
        const sorted = [...newPlaced].sort((a,b)=>a-b);
        if (newPlaced.join(',') === sorted.join(',')) {
          playAudio("correct");
        } else {
          playAudio("wrong");
          setTimeout(() => {
            setCards([58, 29, 71, 15]);
            setPlaced([null, null, null, null]);
          }, 1500);
        }
      }
    }
  };

  const isDone = placed.every(x => x !== null) && placed.join(',') === [...placed].sort((a,b)=>a-b).join(',');

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>🚂 Ordering Train</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.2rem' }}>
        Arrange the cards in <strong style={{color:'var(--gold)'}}>ascending order</strong> to make the train go!
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '40px', minHeight: '80px' }}>
        {cards.map((c, i) => (
          <div key={i} onClick={() => c !== null && handleCardClick(i)} style={{ width: '60px', height: '80px', background: c !== null ? (selectedIdx === i ? 'var(--gold)' : 'var(--bg-card)') : 'transparent', border: c !== null ? '2px solid rgba(255,255,255,0.2)' : 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: selectedIdx === i ? '#000' : '#fff', cursor: c !== null ? 'pointer' : 'default' }}>
            {c}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' }}>
        <span style={{ fontSize: '3rem' }}>🚂</span>
        {placed.map((p, i) => (
          <div key={i} onClick={() => handleSlotClick(i)} style={{ width: '70px', height: '50px', background: 'rgba(255,255,255,0.1)', border: '2px dashed rgba(255,255,255,0.3)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', cursor: p === null && selectedIdx !== null ? 'pointer' : 'default' }}>
            {p}
          </div>
        ))}
      </div>

      {isDone && (
        <div style={{ marginTop: '30px', animation: 'bounceIn 0.5s' }}>
          <span style={{ color: '#06D6A0', fontSize: '2rem', fontWeight: 'bold' }}>All aboard! 🚂🎉</span>
          <br/>
          <button className="btn btn-primary btn-lg mt-4" onClick={() => { stopAudio(); onComplete(); }} style={{ transform: 'scale(1.2)' }}>Next Station →</button>
        </div>
      )}
    </div>
  );
}


function SimCrocDiner({ onComplete }) {
  const [round, setRound] = useState(0);
  const [valA, setValA] = useState(42);
  const [valB, setValB] = useState(18);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(null);

  useEffect(() => {
    stopAudio();
    playAudio("sim_croc_intro");
  }, []);

  const generateRound = () => {
    let a = Math.floor(Math.random() * 80) + 10;
    let b = Math.floor(Math.random() * 80) + 10;
    while(a === b) b = Math.floor(Math.random() * 80) + 10;
    setValA(a); setValB(b);
    setAnswered(false);
    setSelectedIdx(null);
  };

  const isLeftBigger = valA > valB;

  const handleCrocClick = (idx) => {
    if (answered) return;
    setSelectedIdx(idx);
    setAnswered(true);
    const correct = (idx === 0 && isLeftBigger) || (idx === 1 && !isLeftBigger);
    if (correct) {
      playAudio("correct");
    } else {
      playAudio("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <div className="station-header"><h2>🐊 Crocodile Diner</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.2rem' }}>
        The hungry crocodile always eats the <strong>greater number</strong>! Tap the croc that is facing the right way.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', margin: '40px 0' }}>
        <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>{valA}</div>
        
        <div style={{ display: 'flex', gap: '20px' }}>
          <button 
            onClick={() => handleCrocClick(0)}
            style={{ 
              fontSize: '3rem', 
              padding: '10px', 
              borderRadius: '12px', 
              border: selectedIdx === 0 ? '4px solid var(--gold)' : '4px solid transparent',
              background: 'rgba(255,255,255,0.05)',
              cursor: answered ? 'default' : 'pointer'
            }}
          >
            &gt; 🐊
          </button>
          <button 
            onClick={() => handleCrocClick(1)}
            style={{ 
              fontSize: '3rem', 
              padding: '10px', 
              borderRadius: '12px', 
              border: selectedIdx === 1 ? '4px solid var(--gold)' : '4px solid transparent',
              background: 'rgba(255,255,255,0.05)',
              cursor: answered ? 'default' : 'pointer',
              transform: 'scaleX(-1)'
            }}
          >
            &gt; 🐊
          </button>
        </div>

        <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>{valB}</div>
      </div>

      {answered && (
        <div style={{ marginTop: '20px', animation: 'bounceIn 0.5s' }}>
          <span style={{ color: (selectedIdx === 0 && isLeftBigger) || (selectedIdx === 1 && !isLeftBigger) ? 'var(--green)' : 'var(--coral)', fontSize: '1.2rem', fontWeight: 'bold' }}>
            {(selectedIdx !== null && ((selectedIdx===0 && isLeftBigger) || (selectedIdx===1 && !isLeftBigger))) ? 'Chomp! Yummy! 🎉' : 'Oops, that croc went hungry!'}
          </span>
          <br/>
          {round < 2 ? (
            <button className="btn btn-primary mt-4" onClick={() => { setRound(r => r + 1); generateRound(); }}>Next Round →</button>
          ) : (
            <button className="btn btn-primary mt-4 btn-lg" onClick={() => { stopAudio(); onComplete(); }} style={{ transform: 'scale(1.2)' }}>Next Station →</button>
          )}
        </div>
      )}
    </div>
  );
}


function SimBalanceScale({ onNext }) {
  const [round, setRound] = useState(0);
  const [placedLeft, setPlacedLeft] = useState(null);
  const [placedRight, setPlacedRight] = useState(null);
  const [selectedNum, setSelectedNum] = useState(null);
  const [nums, setNums] = useState([85, 23]);

  const generateRound = () => {
    setPlacedLeft(null); setPlacedRight(null); setSelectedNum(null);
    let a = Math.floor(Math.random() * 90) + 10;
    let b = Math.floor(Math.random() * 90) + 10;
    while(a === b) b = Math.floor(Math.random() * 90) + 10;
    setNums([a, b]);
  };

  useEffect(() => { stopAudio(); playAudio("sim_scale_intro"); }, [round]);

  const tilt = placedLeft !== null && placedRight !== null 
    ? (placedLeft > placedRight ? -15 : 15) 
    : 0;

  const isDone = placedLeft !== null && placedRight !== null;
  useEffect(() => {
    if (isDone) playAudio("correct");
  }, [isDone]);

  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <div className="station-header"><h2>⚖️ Balance Scale</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.2rem' }}>
        Tap a number, then tap a scale pan! The heavier (greater) number pushes the scale down.
      </p>

      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '40px', flexWrap: 'wrap' }}>
        {nums.map(n => (
          <button 
            key={n} 
            onClick={() => { setSelectedNum(n); playAudio("click"); }}
            style={{ fontSize: '2rem', padding: '10px 20px', background: selectedNum === n ? 'var(--gold)' : 'var(--bg-elevated)', border: 'none', borderRadius: '8px', cursor: (placedLeft===n || placedRight===n) ? 'default' : 'pointer', opacity: (placedLeft===n || placedRight===n) ? 0.5 : 1 }}
          >
            {n}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative', width: '300px', maxWidth: '100%', height: '200px', margin: '0 auto', transition: 'transform 0.5s ease', transform: `rotate(${tilt}deg) scale(0.9)` }}>
        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '20px', height: '100px', background: '#555' }} />
        <div style={{ position: 'absolute', top: '90px', left: 0, width: '300px', height: '10px', background: '#888' }} />
        
        {/* Left Pan */}
        <div 
          onClick={() => { if(selectedNum !== null && placedLeft === null) { setPlacedLeft(selectedNum); setSelectedNum(null); playAudio("click"); } }}
          style={{ position: 'absolute', top: '100px', left: '0', width: '80px', height: '80px', borderBottomLeftRadius: '40px', borderBottomRightRadius: '40px', background: 'rgba(255,255,255,0.1)', border: '2px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          {placedLeft && <span style={{ fontSize: "2.5rem", color: "white" }}>{placedLeft}</span>}
        </div>

        {/* Right Pan */}
        <div 
          onClick={() => { if(selectedNum !== null && placedRight === null) { setPlacedRight(selectedNum); setSelectedNum(null); playAudio("click"); } }}
          style={{ position: 'absolute', top: '100px', right: '0', width: '80px', height: '80px', borderBottomLeftRadius: '40px', borderBottomRightRadius: '40px', background: 'rgba(255,255,255,0.1)', border: '2px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          {placedRight && <span style={{ fontSize: "2.5rem", color: "white" }}>{placedRight}</span>}
        </div>
      </div>

      {isDone && (
        <div style={{ marginTop: '30px', animation: 'bounceIn 0.5s' }}>
          <span style={{ color: 'var(--green)', fontSize: '1.5rem', fontWeight: 'bold' }}>{placedLeft > placedRight ? `${placedLeft} is heavier!` : `${placedRight} is heavier!`}</span>
          <br/>
          {round < 2 ? (
    <button className="btn btn-primary mt-4 btn-lg" onClick={() => { setRound(r => r + 1); generateRound(); }}>Next Round →</button>
  ) : (
    <button className="btn btn-primary mt-4 btn-lg" onClick={() => { stopAudio(); onNext(); }}>Next Station →</button>
  )}
        </div>
      )}
    </div>
  );
}

function SimBalloonPop({ onComplete }) {
  const [round, setRound] = useState(0);
  const [balloons, setBalloons] = useState([
    { id: 1, val: 99, color: '#ef476f', popped: false },
    { id: 2, val: 21, color: '#ffd166', popped: false },
    { id: 3, val: 55, color: '#06d6a0', popped: false },
    { id: 4, val: 8, color: '#118ab2', popped: false },
  ]);
  const [expectedIdx, setExpectedIdx] = useState(0);

  const generateRound = () => {
    let vals = new Set();
    while(vals.size < 4) vals.add(Math.floor(Math.random() * 90) + 10);
    const arr = Array.from(vals);
    setBalloons([
      { id: 1, val: arr[0], color: '#ef476f', popped: false },
      { id: 2, val: arr[1], color: '#ffd166', popped: false },
      { id: 3, val: arr[2], color: '#06d6a0', popped: false },
      { id: 4, val: arr[3], color: '#118ab2', popped: false },
    ]);
    setExpectedIdx(0);
  };
  const sortedVals = [...balloons].map(b => b.val).sort((a,b)=>a-b);

  useEffect(() => { stopAudio(); playAudio("sim_balloon_intro"); }, [round]);

  const pop = (val) => {
    if (val === sortedVals[expectedIdx]) {
      setBalloons(balloons.map(b => b.val === val ? { ...b, popped: true } : b));
      setExpectedIdx(e => e + 1);
      if (expectedIdx === 3) playAudio("correct");
      else playAudio("click");
    } else {
      playAudio("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <div className="station-header"><h2>🎈 Balloon Pop</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.2rem' }}>
        Pop the balloons from <strong>smallest to greatest</strong>!
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', height: '200px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {balloons.map((b, i) => (
          <div 
            key={b.id} 
            onClick={() => !b.popped && pop(b.val)}
            style={{ 
              width: '70px', height: '90px', borderRadius: '50%', background: b.color, 
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 'bold',
              cursor: b.popped ? 'default' : 'pointer',
              opacity: b.popped ? 0 : 1,
              transform: b.popped ? 'scale(1.5)' : `translateY(-${Math.sin(i)*20}px)`,
              transition: 'all 0.3s ease'
            }}
          >
            {b.val}
          </div>
        ))}
      </div>

      {expectedIdx === 4 && (
        <div style={{ marginTop: '30px', animation: 'bounceIn 0.5s' }}>
          <span style={{ color: 'var(--green)', fontSize: '2rem', fontWeight: 'bold' }}>All popped! 🎈🎉</span>
          <br/>
          {round < 2 ? (
    <button className="btn btn-primary mt-4 btn-lg" onClick={() => { setRound(r => r + 1); generateRound(); }}>Next Round →</button>
  ) : (
    <button className="btn btn-primary mt-4 btn-lg" onClick={() => { stopAudio(); onComplete(); }} style={{ transform: 'scale(1.2)' }}>🎉 Complete Sandbox!</button>
  )}
        </div>
      )}
    </div>
  );
}

function SimulatePhase({ onNext, onBack }) {
  const [station, setStation] = useState(0);
  const nextStation = () => { if (station < 5) setStation(s => s + 1); };

  useEffect(() => {
    // Initial audio is handled inside components
  }, []);

  return (
    <div className="simulate-phase w-full flex flex-col items-center">
      <div className="simulate-header w-full max-w-4xl text-center" style={{ marginBottom: '32px' }}>
        <h3 className="simulate-label flex items-center justify-center gap-3" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
          🧪 Sandbox Simulator
          <button onClick={() => playAudio("simulate")} className="btn btn-sm btn-outline" style={{ padding: '8px', border: 'none' }}>🔊</button>
        </h3>
      </div>

      <div className="progress-dots" style={{ marginBottom: '32px' }}>
        {STATIONS.map((s, i) => (
          <div key={i} className="simulate-dot-wrapper">
            <div className={`progress-dot ${i === station ? 'active' : i < station ? 'completed' : ''}`} style={{ width: '16px', height: '16px', marginBottom: '8px' }} />
            <span className="simulate-dot-label" style={{ fontSize: '1.5rem' }}>{s.icon}</span>
          </div>
        ))}
      </div>

      <div className="glass-card w-full max-w-4xl mt-6 p-8 flex flex-col items-center justify-center relative shadow-lg" style={{ minHeight: '450px' }}>
        {station === 0 && <SimJungle onNext={nextStation} />}
        {station === 1 && <SimNumberLine onNext={nextStation} />}
        {station === 2 && <SimOrderingTrain onComplete={nextStation} />}
        {station === 3 && <SimCrocDiner onComplete={nextStation} />}
        {station === 4 && <SimBalanceScale onNext={nextStation} />}
        {station === 5 && <SimBalloonPop onComplete={onNext} />}
      </div>

      <div className="sim-nav w-full max-w-4xl" style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>← Back</button>
        <button onClick={() => { stopAudio(); onNext(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>Skip Phase →</button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                4. PLAY PHASE                               */
/* -------------------------------------------------------------------------- */
function PracticePhase({ onComplete, onBack }) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  
    const QUIZ = [
    { type: "mcq", q: "Compare the two numbers. 34 and 67. Which symbol goes in the box?", audio: "q1", opts: ["<", ">", "="], ans: "<", label: "34 [ ] 67" },
    { type: "mcq", q: "Which number is greater, 15 or 25?", audio: "q2", opts: ["15", "25"], ans: "25" },
    { type: "mcq", q: "Which number is smaller, 42 or 24?", audio: "q3", opts: ["42", "24"], ans: "24" },
    { type: "mcq", q: "Compare the numbers: 89 and 98. Which symbol fits?", audio: "q4", opts: ["<", ">", "="], ans: "<", label: "89 [ ] 98" },
    { type: "mcq", q: "Which number is the greatest? 5, 99, 41, 17.", audio: "q5", opts: ["5", "99", "41", "17"], ans: "99" },
    { type: "mcq", q: "Which number is the smallest? 33, 21, 55, 12.", audio: "q6", opts: ["33", "21", "55", "12"], ans: "12" },
    { type: "mcq", q: "Choose the correct symbol to compare 50 and 50.", audio: "q7", opts: ["<", ">", "="], ans: "=", label: "50 [ ] 50" },
    { type: "mcq", q: "Arrange these numbers from smallest to greatest. 45, 12, 78, 34.", audio: "q8", opts: ["12, 34, 45, 78", "78, 45, 34, 12", "12, 45, 34, 78"], ans: "12, 34, 45, 78" },
    { type: "mcq", q: "Arrange these numbers from greatest to smallest. 11, 88, 33, 66.", audio: "q9", opts: ["11, 33, 66, 88", "88, 66, 33, 11", "88, 33, 66, 11"], ans: "88, 66, 33, 11" },
    { type: "mcq", q: "If John has 14 apples and Mary has 41, who has more?", audio: "q10", opts: ["John", "Mary", "Same"], ans: "Mary" },
    { type: "mcq", q: "Which is the smallest? 100, 99, or 90.", audio: "q11", opts: ["100", "99", "90"], ans: "90" },
    { type: "mcq", q: "Which is the greatest? 56, 65, or 55.", audio: "q12", opts: ["56", "65", "55"], ans: "65" },
    { type: "mcq", q: "Compare 77 and 70. Which symbol goes in between?", audio: "q13", opts: ["<", ">", "="], ans: ">", label: "77 [ ] 70" },
    { type: "mcq", q: "Put in order from smallest to greatest: 1, 9, 5.", audio: "q14", opts: ["1, 5, 9", "9, 5, 1", "1, 9, 5"], ans: "1, 5, 9" },
    { type: "mcq", q: "Put in order from greatest to smallest: 22, 12, 32.", audio: "q15", opts: ["32, 22, 12", "12, 22, 32", "22, 32, 12"], ans: "32, 22, 12" },
    { type: "mcq", q: "Which number comes first if we order smallest to greatest? 40, 14, 44.", audio: "q16", opts: ["40", "14", "44"], ans: "14" },
    { type: "mcq", q: "Which number comes last if we order smallest to greatest? 6, 16, 60.", audio: "q17", opts: ["6", "16", "60"], ans: "60" },
    { type: "mcq", q: "True or False: 35 is greater than 53.", audio: "q18", opts: ["True", "False"], ans: "False" },
    { type: "mcq", q: "True or False: 99 is less than 100.", audio: "q19", opts: ["True", "False"], ans: "True" },
    { type: "mcq", q: "You found 3 chests with 25, 52, and 20 coins. Which chest has the most coins?", audio: "q20", opts: ["25", "52", "20"], ans: "52" }
  ];

  useEffect(() => {
    stopAudio();
    if (qIndex === 0) {
      playAudio("practice_intro");
      setTimeout(() => playAudio(QUIZ[qIndex].audio), 4000); // give intro time to play
    } else {
      playAudio(QUIZ[qIndex].audio);
    }
  }, [qIndex]);

  const handleAns = (val) => {
    if (val === QUIZ[qIndex].ans) {
      playAudio("correct");
      setScore(s => s + 1);
    } else {
      playAudio("wrong");
    }
    
    setTimeout(() => {
      if (qIndex < QUIZ.length - 1) {
        setQIndex(qIndex + 1);
      } else {
        stopAudio();
        onComplete({ correct: score + (val === QUIZ[qIndex].ans ? 1 : 0), total: QUIZ.length, xp: (score + (val === QUIZ[qIndex].ans ? 1 : 0)) * 10 });
      }
    }, 1500); // Increased wait time so user can hear the correct/wrong sound
  };

  return (
    <div className="practice-phase w-full flex flex-col items-center justify-center" style={{ minHeight: "100vh", paddingTop: "80px", paddingBottom: "40px" }}>
      <div className="glass-card w-full max-w-4xl mt-6 p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden" style={{ minHeight: "500px", justifyContent: "center" }}>
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb703] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#06D6A0] opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <h2 style={{ fontSize: '2.5rem', color: 'var(--gold)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', zIndex: 10 }}>
          <span>🎮</span> Quiz Time! ({qIndex + 1}/{QUIZ.length})
        </h2>
        <h3 style={{ fontSize: '2.2rem', marginBottom: '30px', color: '#fff', maxWidth: '800px', lineHeight: '1.4', zIndex: 10 }}>
          {QUIZ[qIndex].q}
        </h3>
        {QUIZ[qIndex].label && (
          <div style={{ fontSize: '3rem', fontWeight: 'bold', margin: '20px 0', background: 'rgba(0,0,0,0.3)', padding: '15px 40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', zIndex: 10 }}>
            {QUIZ[qIndex].label}
          </div>
        )}
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center', zIndex: 10, marginTop: '30px', width: '100%' }}>
          {QUIZ[qIndex].opts.map(opt => (
            <button key={opt} className="btn btn-primary" style={{ fontSize: '1.8rem', padding: '20px 40px', minWidth: '180px' }} onClick={() => handleAns(opt)}>
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div className="w-full max-w-4xl mt-8">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>← Back</button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                5. REFLECT PHASE                            */
/* -------------------------------------------------------------------------- */
function ReflectPhase({ score, onRestart, onBack }) {
  useEffect(() => {
    stopAudio();
    playAudio("reflect");
  }, []);

  return (
    <div className="reflect-phase w-full flex flex-col items-center">
      <div className="glass-card w-full max-w-3xl p-10 flex flex-col items-center text-center">
        <h2 className="text-[#06D6A0] font-black mb-4" style={{ fontSize: "5rem" }}>Great Job! 🏆</h2>
        <p className="text-xl text-white/80 mb-8">You scored {score.correct} out of {score.total}!</p>
        <div className="text-8xl mb-8 animate-bounce">📓</div>
        <p className="text-lg text-white/70 mb-8">What did you learn today? Write it in your journal.</p>
        
        <div className="flex gap-4">
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline">← Back</button>
          <button onClick={() => { stopAudio(); onRestart(); }} className="btn btn-primary">Play Again 🔄</button>
        </div>
      </div>
    </div>
  );
}
