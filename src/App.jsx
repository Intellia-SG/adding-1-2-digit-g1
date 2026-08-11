import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, FlaskConical, Gamepad2, BookMarked, ArrowRight, ArrowLeft, Trophy, Star, Sparkles, Volume2, VolumeX, ShieldAlert, ShieldCheck, Crown } from 'lucide-react';
import { SimMakeTen, SimNumberLine, SimDoubles, SimBalanceScale, SimHiddenAddend, SimMonsterDiner, SimSplitting, SimMagicalChest } from './Simulations';

let currentAudio = null;
let audioQueue = [];
let globalIsMuted = false;
let currentAudioIds = [];

const playVoice = (audioIds, onComplete) => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  
  if (typeof audioIds === 'string') audioIds = [audioIds];
  
  if (audioIds && audioIds.length > 0) {
    currentAudioIds = [...audioIds];
  } else {
    audioIds = [...currentAudioIds];
  }
  
  if (globalIsMuted) {
    if (onComplete) onComplete();
    return;
  }
  
  if (!audioIds || audioIds.length === 0) {
    if (onComplete) onComplete();
    return;
  }
  
  audioQueue = [...audioIds];
  
  const playNext = () => {
    if (audioQueue.length === 0) {
      if (onComplete) onComplete();
      return;
    }
    const id = audioQueue.shift();
    if (!id) {
       playNext();
       return;
    }
    currentAudio = new Audio(`/audio/${id}.mp3`);
    currentAudio.onended = playNext;
    currentAudio.onerror = playNext;
    currentAudio.play().catch(e => {
       console.log("Audio play error", e);
       playNext();
    });
  };
  
  playNext();
};

const PHASES = ["welcome", "wonder", "story", "simulate", "practice", "reflect"];

// Actual animated cartoon GIF URLs
import chestGif from './assets/chest.gif';
import storyLeo from './assets/story_leo.png';
import storyIntroImg from './assets/story_intro.png';
import storyDoublesImg from './assets/story_doubles.png';
import storyMaketenImg from './assets/story_maketen.png';
import storyFinalImg from './assets/story_final.png';

const CHEST_GIF = chestGif;
const LEO_GIF = storyLeo;

export default function App() {
  const [phase, setPhase] = useState("welcome");
  const [playScore, setPlayScore] = useState({ correct: 0, total: 20 });
  
  useEffect(() => {
    // Preload story images so they appear instantly
    [storyIntroImg, storyDoublesImg, storyMaketenImg, storyFinalImg].forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);
  const [muted, setMuted] = useState(false);

  const phaseIndex = PHASES.indexOf(phase);
  const handleNext = () => { if (phaseIndex < PHASES.length - 1) setPhase(PHASES[phaseIndex + 1]); };
  
  const toggleMute = () => {
    const nextMute = !muted;
    setMuted(nextMute);
    globalIsMuted = nextMute;
    if (nextMute && currentAudio) {
      currentAudio.pause();
    } else if (!nextMute) {
      playVoice(currentAudioIds);
    }
  };

  return (
    <>
      <div className="floating-numbers">
         <div className="floating-number" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>{'+'}</div>
         <div className="floating-number" style={{ top: '30%', right: '20%', animationDelay: '2s' }}>{'-'}</div>
         <div className="floating-number" style={{ bottom: '20%', left: '30%', animationDelay: '4s' }}>{'='}</div>
         <div className="floating-number" style={{ bottom: '40%', right: '10%', animationDelay: '6s' }}>10</div>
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
          <button className="home-btn" onClick={() => { if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; } setPhase("welcome"); }}>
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
              { id: "practice", label: "Practice", icon: "🎮" },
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
          {phase === "welcome" && <Welcome key="welcome" onStart={handleNext} />}
          {phase === "wonder" && <Wonder key="wonder" onNext={handleNext} />}
          {phase === "story" && <Story key="story" onNext={handleNext} />}
          {phase === "simulate" && <Simulate key="simulate" onNext={handleNext} />}
          {phase === "practice" && <Play key="practice" onNext={handleNext} onComplete={(score) => setPlayScore(score)} />}
          {phase === "reflect" && <Reflect key="reflect" score={playScore} onRestart={() => setPhase("welcome")} />}
        </AnimatePresence>
      </div>
    </>
  );
}

/* --- WELCOME --- */
function Welcome({ onStart }) {
  const [learningStarted, setLearningStarted] = useState(false);
  
  return (
    <div className="intro-screen">
      <div className="intro-badge">✨ · Grade 1 Maths</div>
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Adding 1-Digit</span>{' '}
        <span style={{ color: 'var(--text-primary)' }}>& 2-Digit Numbers</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: 4, fontFamily: 'var(--font-display)' }}>
        Lesson 1.3 · Learn amazing addition strategies
      </p>

      <div className="mascot-container">
        <div className="mascot">🦁</div>
        <div className="speech-bubble">
          Let's add some numbers! ➕
        </div>
      </div>

      <p className="intro-desc">
        Help <strong style={{ color: 'var(--gold)' }}>Leo the Lion</strong> solve addition problems super fast in his head!
      </p>

      <div className="intro-journey-map" style={{ transform: 'scale(1.2)', transformOrigin: 'top center', margin: '30px 0' }}>
        <h3 className="intro-journey-title" style={{ fontSize: '1.4rem' }}>Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "A mystery" },
            { icon: "📖", label: "Story", desc: "Hear the tale" },
            { icon: "🧪", label: "Simulate", desc: "Sandbox play" },
            { icon: "🎮", label: "Practice", desc: "Quiz challenges" },
            { icon: "📓", label: "Reflect", desc: "Journal log" }
          ].map((p, i, arr) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon" style={{ fontSize: '1.8rem' }}>{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label" style={{ fontSize: '1.1rem' }}>{p.label}</div>
                <div className="intro-journey-desc" style={{ fontSize: '0.9rem' }}>{p.desc}</div>
              </div>
              {i < arr.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {!learningStarted ? (
        <button className="btn btn-primary btn-lg intro-start-btn" onClick={() => { playVoice(["welcome", "welcome_leo"]); setLearningStarted(true); }}>
          Start Learning
        </button>
      ) : (
        <button className="btn btn-primary btn-lg intro-start-btn" style={{ marginTop: '20px' }} onClick={() => { onStart(); }}>
          🚀 Begin Your Journey!
        </button>
      )}
    </div>
  );
}

/* --- WONDER --- */
function Wonder({ onNext }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    playVoice("wonder_full");
    const t1 = setTimeout(() => setStage(1), 1000);
    const t2 = setTimeout(() => setStage(2), 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleDiscover = () => {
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
          <div className="mascot thinking">🦁</div>
        </div>
        
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`} style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
          <div className="wonder-emoji" style={{ fontSize: '3.5rem', marginBottom: '15px' }}>💎🔴</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.8rem', lineHeight: '1.5', color: '#fff', textAlign: 'center' }}>
            Look at these magic stones! ✨ 19 blue stones 🔵 and 6 red stones 🔴. Which addition strategy can we use? 🤔 Make a 20! 🎯 Take 1 from the 6 to make 20, leaving 5. 20 plus 5 is 25! 🌟
          </h2>
        </div>
        
        <button className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`} onClick={handleDiscover} id="discover-btn" style={{ marginTop: '30px' }}>
          <span className="wonder-btn-sparkle">📖</span>
          Go to Story Phase →
        </button>
      </div>
    </div>
  );
}

/* --- STORY (WITH AI CARTOON IMAGES) --- */
function Story({ onNext }) {
  const [step, setStep] = useState(0);

  const steps = [
    { 
      title: "The Grand Tournament",
      text: "Leo the Lion, is practicing for the Grand Addition Tournament! He has to solve addition problems, super fast.", 
      audio: "story_0",
      image: storyIntroImg
    },
    { 
      title: "Strategy: Doubles",
      text: "First strategy... Doubles! When adding two of the same number, just double it! 6 gems, plus 6 gems... is instantly 12!", 
      audio: "story_1",
      image: storyDoublesImg
    },
    { 
      title: "Strategy: Make a Ten",
      text: "Next, is the Make a Ten trick! To add 8 and 5... take 2, from the 5, to make a perfect 10!", 
      audio: "story_2",
      image: storyMaketenImg
    },
    { 
      title: "Addition Master",
      text: "Now Leo has 10... and 3 gems left. 10 plus 3... equals 13! He is an Addition Master!", 
      audio: "story_3",
      image: storyFinalImg
    }
  ];

  useEffect(() => {
    playVoice(steps[step].audio);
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.1 }}
            className="font-display font-black text-[#ffb703] mb-6 drop-shadow-md" style={{ fontSize: "3rem", fontFamily: "var(--font-display)" }}
          >
            {steps[step].title}
          </motion.h2>

          <motion.p 
            key={`text-${step}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.1 }}
            className="text-white/90 font-medium" style={{ fontSize: "1.8rem", lineHeight: "1.6" }}
          >
            {steps[step].text}
          </motion.p>
        </div>

      </div>

      {/* Nav */}
      <div className="flex justify-between w-full max-w-6xl mt-8 px-4 items-center">
        <div className="flex gap-2 mx-auto">
          {steps.map((_, i) => (
            <div key={i} className={`w-3 h-3 rounded-full transition-all ${i === step ? 'bg-[#ffb703] scale-125' : 'bg-white/20'}`} />
          ))}
        </div>
        <button 
          onClick={() => {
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

/* --- SIMULATE --- */
const SIM_STATIONS = [
  { id: 0, comp: SimMakeTen },
  { id: 1, comp: SimNumberLine },
  { id: 2, comp: SimDoubles },
  { id: 3, comp: SimBalanceScale },
  { id: 4, comp: SimHiddenAddend },
  { id: 5, comp: SimMonsterDiner },
  { id: 6, comp: SimSplitting },
  { id: 7, comp: SimMagicalChest },
];

function Simulate({ onNext }) {
  const [stationIdx, setStationIdx] = useState(0);

  const handleStationComplete = () => {
    if (stationIdx < SIM_STATIONS.length - 1) {
      setStationIdx(i => i + 1);
    } else {
      onNext();
    }
  };

  const CurrentStation = SIM_STATIONS[stationIdx].comp;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center w-full max-w-4xl">
       <div className="flex items-center gap-4 mb-4 justify-center">
         <h2 className="text-3xl font-black text-[#FFB703]">Station {stationIdx + 1} of 8</h2>
       </div>
       <div className="bg-[#1A1A2E] border border-white/10 rounded-3xl w-full p-8 shadow-2xl flex justify-center min-h-[500px]">
          <CurrentStation onComplete={handleStationComplete} playVoice={playVoice} />
       </div>
       <div className="mt-8 flex justify-center">
         <button onClick={() => { onNext(); }} className="bg-white/10 text-white font-bold px-8 py-3 rounded-full hover:bg-white/20 transition-colors">
           Skip to Practice →
         </button>
       </div>
    </motion.div>
  );
}

/* --- PLAY (STATIC 20 QUESTIONS) --- */
const STATIC_QUESTIONS = [
  { p1: 12, p2: 5, opts: [17, 18, 16, 15], text: "Find the sum of 12 and 5." },
  { p1: 23, p2: 6, opts: [29, 28, 27, 30], text: "If Leo has 23 apples and gets 6 more, how many does he have?" },
  { p1: 14, p2: 14, opts: [28, 26, 30, 24], text: "What is 14 plus 14?" },
  { p1: 18, p2: 4, opts: [22, 21, 23, 24], text: "Combine 18 and 4." },
  { p1: 31, p2: 7, opts: [38, 37, 39, 40], text: "Add 31 and 7 together." },
  { p1: 45, p2: 5, opts: [50, 49, 51, 55], text: "What is the total of 45 and 5?" },
  { p1: 29, p2: 3, opts: [32, 31, 33, 30], text: "29 frogs were on a log, 3 more joined. How many frogs are there now?" },
  { p1: 16, p2: 16, opts: [32, 34, 30, 36], text: "Find the double of 16." },
  { p1: 52, p2: 8, opts: [60, 59, 61, 58], text: "If you have 52 and add 8, what do you get?" },
  { p1: 64, p2: 9, opts: [73, 72, 74, 71], text: "What is 64 plus 9?" },
  { p1: 37, p2: 5, opts: [42, 41, 43, 40], text: "Find the sum of 37 and 5." },
  { p1: 48, p2: 6, opts: [54, 53, 55, 52], text: "Combine 48 and 6." },
  { p1: 25, p2: 25, opts: [50, 45, 55, 60], text: "What is 25 plus 25?" },
  { p1: 19, p2: 7, opts: [26, 25, 27, 28], text: "Leo collected 19 gems, then found 7 more. How many gems does he have?" },
  { p1: 73, p2: 8, opts: [81, 80, 82, 79], text: "Add 73 and 8 together." },
  { p1: 81, p2: 9, opts: [90, 89, 91, 88], text: "What is the total of 81 and 9?" },
  { p1: 56, p2: 6, opts: [62, 61, 63, 60], text: "If you have 56 and add 6, what do you get?" },
  { p1: 35, p2: 35, opts: [70, 65, 75, 80], text: "Find the double of 35." },
  { p1: 49, p2: 4, opts: [53, 52, 54, 51], text: "Combine 49 and 4." },
  { p1: 88, p2: 5, opts: [93, 92, 94, 91], text: "Find the sum of 88 and 5." }
];

function Play({ onNext, onComplete }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const currentQ = STATIC_QUESTIONS[currentIdx];
  const target = currentQ.p1 + currentQ.p2;

  useEffect(() => {
    setFeedback(null);
    playVoice(`play_q${currentIdx + 1}`);
  }, [currentIdx]);

  const handleOptionClick = (opt) => {
    if (feedback) return;
    const isCorrect = opt === target;
    
    if (isCorrect) {
      setFeedback("correct"); setScore(s => s + 1); playVoice("correct");
    } else {
      setFeedback("wrong"); playVoice("wrong");
    }
    
    setTimeout(() => {
      if (currentIdx < 19) setCurrentIdx(i => i + 1);
      else { onComplete({ correct: score + (isCorrect ? 1 : 0), total: 20 }); onNext(); }
    }, 2500);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center w-full max-w-3xl min-h-[75vh]" style={{ marginTop: '15vh' }}>
      <div className="w-full flex justify-between items-center mb-6">
        <span className="text-[#FFB703] font-bold text-xl">Question {currentIdx + 1} of 20</span>
        <div className="flex items-center gap-2 font-bold bg-white/10 px-4 py-2 rounded-full"><Star className="w-5 h-5 text-[#FFB703] fill-current" /> {score * 10} XP</div>
      </div>

      <div className="bg-[#1A1A2E] border border-white/10 rounded-3xl p-8 sm:p-12 w-full text-center shadow-2xl relative min-h-[450px] flex flex-col justify-center items-center">
        
        <h3 className="text-white font-bold mb-12 text-4xl sm:text-5xl" style={{ lineHeight: '1.2' }}>{currentQ.text}</h3>
        
        <div className="grid grid-cols-2 gap-6 w-full max-w-lg mx-auto">
          {currentQ.opts.map((opt, i) => {
            const isTarget = feedback !== null && opt === target;
            return (
              <button key={i} disabled={feedback !== null} onClick={() => handleOptionClick(opt)} className={`py-8 rounded-2xl font-black text-4xl transition-all border-4 ${isTarget ? 'bg-green-500 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.6)]' : 'bg-white text-[#100b2a] border-gray-300 hover:scale-105 hover:bg-gray-100'}`}>
                {opt}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback && (
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`absolute bottom-4 left-4 right-4 p-6 rounded-xl font-black text-white text-3xl ${feedback === 'correct' ? 'bg-[#06D6A0]' : 'bg-[#EF476F]'}`}>
              {feedback === 'correct' ? "🎉 Very Good!" : "❌ Wrong!"}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function Reflect({ score, onRestart }) {
  const [journal, setJournal] = useState("");
  const reflectPrompt = "Leo the Lion wants to know: What is your favorite addition strategy?";

  useEffect(() => {
    playVoice("reflect_prompt");
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center w-full max-w-2xl text-center">
      <div className="w-24 h-24 rounded-full bg-[#FFB703]/20 flex items-center justify-center mb-6"><Trophy className="w-12 h-12 text-[#FFB703]" /></div>
      <h2 className="text-4xl font-black mb-2">Case Closed!</h2>
      <p className="text-xl text-white/80 mb-8">You earned {score.correct * 10} XP points.</p>
      <div className="bg-[#1A1A2E] border border-white/10 rounded-3xl p-8 w-full shadow-2xl mb-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-4xl">📓</span><h3 className="text-xl font-bold text-left text-white/90">Detective Journal</h3>
          <button onClick={() => playVoice("reflect_prompt")} className="ml-auto p-2 bg-white/10 rounded-full hover:bg-[#FFB703] hover:text-[#100b2a] transition-colors"><Volume2 className="w-5 h-5 text-white" /></button>
        </div>
        <p className="text-left text-white/70 font-medium mb-4">{reflectPrompt}</p>
        <textarea value={journal} onChange={e => setJournal(e.target.value)} placeholder="The total gets bigger..." className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-medium focus:outline-none focus:border-[#FFB703] min-h-[120px] resize-none" />
      </div>
      <button onClick={() => { onRestart(); }} className="bg-[#06D6A0] text-[#100b2a] font-black text-2xl px-12 py-5 rounded-full shadow-[0_8px_30px_rgba(6,214,160,0.4)] hover:scale-105 transition-transform">Finish & Save</button>
    </motion.div>
  );
}
