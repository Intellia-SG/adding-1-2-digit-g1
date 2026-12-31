import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Trophy,
  Star,
  Volume2,
  VolumeX,
  Home,
  Lightbulb,
  Sparkles,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  SimMakeTen,
  SimNumberLine,
  SimDoubles,
  SimBalanceScale,
  SimHiddenAddend,
  SimMonsterDiner,
  SimSplitting,
  SimMagicalChest,
} from './Simulations';
import { PRACTICE_WORLDS, TOTAL_PRACTICE_QUESTIONS } from './data/practiceWorlds';
import {
  WonderStonesVisual,
  StoryDoublesVisual,
  StoryMakeTenVisual,
  HintVisualAid,
} from './components/MathVisuals';
import { playVoice, stopVoice, setAudioMuted, replayCurrentVoice } from './utils/audioManager';

import storyIntroImg from './assets/story_intro.png';
import storyFinalImg from './assets/story_final.png';
import storyLeoImg from './assets/story_leo.png';

const PHASES = ['welcome', 'wonder', 'story', 'simulate', 'practice', 'reflect'];
const STORAGE_KEY = 'g1_adding_digits_progress_v1';
const JOURNAL_KEY = 'g1_adding_digits_journal_v1';

const JOURNEY_STEPS = [
  { id: 'wonder', label: 'Wonder', icon: '🔍' },
  { id: 'story', label: 'Story', icon: '📖' },
  { id: 'simulate', label: 'Simulate', icon: '🧪' },
  { id: 'practice', label: 'Practice', icon: '🎮' },
  { id: 'reflect', label: 'Reflect', icon: '📓' },
];

const WONDER_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 7.3 + 4) % 94}%`,
  top: `${(i * 13.7 + 6) % 88}%`,
  delay: `${(i % 5) * 0.9}s`,
  duration: `${9 + (i % 4) * 3}s`,
  size: `${1 + (i % 3) * 0.35}rem`,
}));

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

function calcStars(correct, total) {
  if (total <= 0) return 0;
  const pct = (correct / total) * 100;
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

export default function App() {
  const [phase, setPhase] = useState('welcome');
  const [muted, setMuted] = useState(false);
  const [worldProgress, setWorldProgress] = useState(loadProgress);

  useEffect(() => {
    [storyIntroImg, storyFinalImg, storyLeoImg].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => stopVoice();
  }, []);

  const goToPhase = useCallback((nextPhase) => {
    // Always stop skipped/previous phase narration immediately
    stopVoice();
    setPhase(nextPhase);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNext = useCallback(() => {
    const idx = PHASES.indexOf(phase);
    if (idx < PHASES.length - 1) {
      goToPhase(PHASES[idx + 1]);
    }
  }, [phase, goToPhase]);

  const toggleMute = () => {
    const nextMute = !muted;
    setMuted(nextMute);
    setAudioMuted(nextMute);
    if (!nextMute && phase !== 'welcome') {
      replayCurrentVoice();
    }
  };

  const handleRecordWorldScore = useCallback((worldId, correct, total) => {
    setWorldProgress((prev) => {
      const prevEntry = prev[worldId];
      const bestCorrect = prevEntry ? Math.max(prevEntry.correct, correct) : correct;
      const next = {
        ...prev,
        [worldId]: {
          correct: bestCorrect,
          total,
          stars: calcStars(bestCorrect, total),
          lastPlayedAt: Date.now(),
        },
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const totalStars = Object.values(worldProgress).reduce((s, w) => s + (w.stars || 0), 0);
  const totalCorrect = Object.values(worldProgress).reduce((s, w) => s + (w.correct || 0), 0);
  const worldsCompleted = Object.keys(worldProgress).length;

  return (
    <>
      <div className="floating-numbers" aria-hidden="true">
        <div className="floating-number" style={{ top: '12%', left: '8%', animationDelay: '0s' }}>+</div>
        <div className="floating-number" style={{ top: '28%', right: '14%', animationDelay: '3s' }}>10</div>
        <div className="floating-number" style={{ bottom: '18%', left: '22%', animationDelay: '5s' }}>=</div>
        <div className="floating-number" style={{ bottom: '36%', right: '8%', animationDelay: '7s' }}>20</div>
      </div>

      <div className="app-shell">
        {/* Responsive Top Header Bar — prevents ANY overlap between Home, Journey Bar & Audio */}
        <header className="app-header">
          <div className="header-left">
            {phase !== 'welcome' ? (
              <button
                type="button"
                className="header-pill-btn"
                onClick={() => goToPhase('welcome')}
                aria-label="Go to home screen"
              >
                <Home size={18} />
                <span className="hide-xs">Home</span>
              </button>
            ) : (
              <div className="header-brand-chip">✨ Grade 1 Math</div>
            )}
          </div>

          {phase !== 'welcome' && (
            <nav className="journey-bar" aria-label="Learning journey">
              {JOURNEY_STEPS.map((step, idx) => {
                const isActive = phase === step.id;
                const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
                return (
                  <div key={step.id} className="journey-step-wrapper">
                    <button
                      type="button"
                      className={`journey-step ${isActive ? 'active' : ''} ${isPast ? 'completed' : ''}`}
                      onClick={() => goToPhase(step.id)}
                      aria-current={isActive ? 'step' : undefined}
                      title={`Jump to ${step.label}`}
                    >
                      <span className="journey-step-dot">{isPast ? '✓' : step.icon}</span>
                      <span className="journey-step-label">{step.label}</span>
                    </button>
                    {idx < JOURNEY_STEPS.length - 1 && (
                      <div className={`journey-connector ${isPast ? 'filled' : ''}`} />
                    )}
                  </div>
                );
              })}
            </nav>
          )}

          <div className="header-right">
            <button
              type="button"
              onClick={toggleMute}
              className={`header-icon-btn ${muted ? 'muted' : ''}`}
              aria-label={muted ? 'Unmute audio narration' : 'Mute audio narration'}
              title={muted ? 'Unmute audio' : 'Mute audio'}
            >
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        </header>

        <main className="app-main">
          <AnimatePresence mode="wait">
            {phase === 'welcome' && (
              <Welcome key="welcome" onStart={handleNext} worldsCompleted={worldsCompleted} />
            )}
            {phase === 'wonder' && <Wonder key="wonder" onNext={handleNext} />}
            {phase === 'story' && <Story key="story" onNext={handleNext} />}
            {phase === 'simulate' && <Simulate key="simulate" onNext={handleNext} />}
            {phase === 'practice' && (
              <Practice
                key="practice"
                worldProgress={worldProgress}
                onRecordWorldScore={handleRecordWorldScore}
                onFinishAll={() => goToPhase('reflect')}
              />
            )}
            {phase === 'reflect' && (
              <Reflect
                key="reflect"
                totalCorrect={totalCorrect}
                totalStars={totalStars}
                worldsCompleted={worldsCompleted}
                onRestart={() => goToPhase('welcome')}
                onBackToPractice={() => goToPhase('practice')}
              />
            )}
          </AnimatePresence>
        </main>
      </div>
    </>
  );
}

/* ─── WELCOME ─── */
function Welcome({ onStart, worldsCompleted }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="phase-section intro-screen"
    >
      <div className="intro-badge">✨ Lesson 1.3 · Grade 1 Mathematics</div>

      <h1 className="intro-title">
        <span className="gold-text">Adding 1-Digit</span> &amp; 2-Digit Numbers
      </h1>

      <div className="intro-hero-card">
        <img src={storyLeoImg} alt="Leo the Lion holding glowing magic stones" className="intro-hero-img" />
        <div className="intro-hero-content">
          <p className="intro-desc">
            Join <strong className="gold-text">Leo the Lion</strong> to master mental addition strategies —
            <strong> Make a Ten</strong>, <strong>Doubles</strong>, <strong>Number Lines</strong>, and
            <strong> Place Value</strong>!
          </p>
          <div className="intro-stats-row">
            <span className="intro-stat-chip">🧪 8 Interactive Stations</span>
            <span className="intro-stat-chip">🗺️ 10 Practice Worlds</span>
            <span className="intro-stat-chip">❓ {TOTAL_PRACTICE_QUESTIONS} Questions</span>
          </div>
          {worldsCompleted > 0 && (
            <div className="intro-resume-note">
              You have already completed {worldsCompleted} / 10 worlds!
            </div>
          )}
          <div className="intro-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                playVoice('welcome');
                onStart();
              }}
            >
              Start Learning <ArrowRight size={22} />
            </button>
          </div>
        </div>
      </div>

      <div className="intro-journey-map">
        <h2 className="intro-journey-title">Your Learning Journey</h2>
        <div className="intro-journey-steps">
          {[
            { icon: '🔍', label: 'Wonder', desc: 'Mystery stones' },
            { icon: '📖', label: 'Story', desc: 'Meet Leo' },
            { icon: '🧪', label: 'Simulate', desc: '8 sandboxes' },
            { icon: '🎮', label: 'Practice', desc: '10 worlds' },
            { icon: '📓', label: 'Reflect', desc: 'Journal log' },
          ].map((p, i, arr) => (
            <div key={p.label} className="intro-journey-step-wrap">
              <div className="intro-journey-step">
                <div className="intro-journey-icon">{p.icon}</div>
                <div className="intro-journey-info">
                  <div className="intro-journey-label">{p.label}</div>
                  <div className="intro-journey-desc">{p.desc}</div>
                </div>
              </div>
              {i < arr.length - 1 && <span className="intro-journey-arrow" aria-hidden="true">→</span>}
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

/* ─── WONDER (Interactive Discovery) ─── */
function Wonder({ onNext }) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    playVoice('wonder_question');
    return () => stopVoice();
  }, []);

  const handleReveal = () => {
    setRevealed(true);
    playVoice('wonder_reveal');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="phase-section wonder-phase"
    >
      <div className="wonder-particles" aria-hidden="true">
        {WONDER_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="wonder-particle"
            style={{
              left: p.left,
              top: p.top,
              animationDelay: p.delay,
              animationDuration: p.duration,
              fontSize: p.size,
            }}
          >
            ✨
          </span>
        ))}
      </div>

      <div className="wonder-card">
        <div className="phase-top-bar">
          <span className="phase-kicker">🔍 The Magic Stones Mystery</span>
          <button
            type="button"
            className="sim-chip-btn"
            onClick={() => playVoice(revealed ? 'wonder_reveal' : 'wonder_question')}
          >
            <Volume2 size={16} /> Listen
          </button>
        </div>

        <h2 className="wonder-heading">
          {revealed
            ? 'Make a 20! Move 1 red stone to turn 19 into 20!'
            : 'Leo found 19 blue stones and 6 red stones. How can we add them super fast?'}
        </h2>

        <WonderStonesVisual revealed={revealed} />

        <p className="wonder-caption">
          {revealed
            ? 'Now we have 20 stones plus 5 red stones left over. 20 + 5 = 25!'
            : 'Think: How many more blue stones do we need to fill the second box and make 20?'}
        </p>

        <div className="phase-action-row">
          {!revealed ? (
            <button type="button" className="btn btn-primary btn-lg" onClick={handleReveal}>
              <Sparkles size={20} /> Reveal the Trick!
            </button>
          ) : (
            <button type="button" className="btn btn-wonder btn-lg" onClick={onNext}>
              Go to Story Phase <ArrowRight size={20} />
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}

/* ─── STORY (Accurate Visual Slides + Back/Next Navigation) ─── */
const STORY_STEPS = [
  {
    title: 'The Grand Tournament',
    text: 'Leo the Lion is practicing for the Grand Addition Tournament! He wants to solve addition problems super fast in his head.',
    audio: 'story_0',
    renderMedia: () => (
      <img src={storyIntroImg} alt="Leo the Lion teaching addition equations in class" className="story-img" />
    ),
  },
  {
    title: 'Strategy: Doubles',
    text: 'First strategy: Doubles! When adding two of the same number, just double it! 6 gems plus 6 gems equals 12 gems right away!',
    audio: 'story_1',
    renderMedia: () => <StoryDoublesVisual />,
  },
  {
    title: 'Strategy: Make a Ten',
    text: 'Next is the Make a Ten trick! To add 8 and 5, move 2 pink gems to the 8 to make a perfect 10!',
    audio: 'story_2',
    renderMedia: () => <StoryMakeTenVisual showFinalStep={false} />,
  },
  {
    title: 'Addition Master',
    text: 'Now Leo has a full 10 and 3 gems left over. 10 plus 3 equals 13! Hooray — Leo is an Addition Master!',
    audio: 'story_3',
    renderMedia: () => (
      <div className="story-final-media">
        <img src={storyFinalImg} alt="Leo the Lion celebrating as Addition Champion" className="story-img" />
        <div className="story-final-eq-badge">10 + 3 = 13!</div>
      </div>
    ),
  },
];

function Story({ onNext }) {
  const [step, setStep] = useState(0);
  const current = STORY_STEPS[step];

  useEffect(() => {
    playVoice(current.audio);
    return () => stopVoice();
  }, [current.audio]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="phase-section story-phase"
    >
      <div className="story-progress">
        <div className="story-progress-bar">
          <div
            className="story-progress-fill"
            style={{ width: `${((step + 1) / STORY_STEPS.length) * 100}%` }}
          />
        </div>
        <span className="story-progress-label">Page {step + 1} of {STORY_STEPS.length}</span>
      </div>

      <article className="story-card">
        <div className="story-media-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={`media-${step}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="story-media-inner"
            >
              {current.renderMedia()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="story-text-panel">
          <div className="phase-top-bar">
            <span className="phase-kicker">📖 Story Time</span>
            <button type="button" className="sim-chip-btn" onClick={() => playVoice(current.audio)}>
              <Volume2 size={16} /> Listen
            </button>
          </div>
          <h2 className="story-title">{current.title}</h2>
          <p className="story-body-text">{current.text}</p>
        </div>
      </article>

      <div className="story-nav">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div className="story-dots" role="tablist" aria-label="Story pages">
          {STORY_STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === step}
              aria-label={`Page ${i + 1}: ${s.title}`}
              className={`story-dot ${i === step ? 'active' : i < step ? 'completed' : ''}`}
              onClick={() => setStep(i)}
            />
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            if (step < STORY_STEPS.length - 1) setStep((s) => s + 1);
            else onNext();
          }}
        >
          {step < STORY_STEPS.length - 1 ? (
            <>Next <ArrowRight size={18} /></>
          ) : (
            <>To Sandbox <ArrowRight size={18} /></>
          )}
        </button>
      </div>
    </motion.section>
  );
}

/* ─── SIMULATE (8 Interactive Stations) ─── */
const SIM_STATIONS = [
  { id: 0, label: 'Make a Ten', icon: '🧱', comp: SimMakeTen },
  { id: 1, label: 'Number Line', icon: '🐸', comp: SimNumberLine },
  { id: 2, label: 'Doubles', icon: '🪞', comp: SimDoubles },
  { id: 3, label: 'Balance', icon: '⚖️', comp: SimBalanceScale },
  { id: 4, label: 'Hidden', icon: '💎', comp: SimHiddenAddend },
  { id: 5, label: 'Monster', icon: '🍪', comp: SimMonsterDiner },
  { id: 6, label: 'Base Ten', icon: '🏢', comp: SimSplitting },
  { id: 7, label: 'Ten Frames', icon: '🔟', comp: SimMagicalChest },
];

function Simulate({ onNext }) {
  const [stationIdx, setStationIdx] = useState(0);

  useEffect(() => () => stopVoice(), []);

  const handleStationComplete = useCallback(() => {
    stopVoice();
    if (stationIdx < SIM_STATIONS.length - 1) {
      setStationIdx((i) => i + 1);
    } else {
      onNext();
    }
  }, [stationIdx, onNext]);

  const jumpToStation = (idx) => {
    stopVoice();
    setStationIdx(idx);
  };

  const CurrentStation = SIM_STATIONS[stationIdx].comp;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="phase-section simulate-phase"
    >
      <div className="simulate-header">
        <span className="phase-kicker">🧪 Interactive Sandbox</span>
        <h2 className="simulate-title">
          Station {stationIdx + 1} of {SIM_STATIONS.length}: {SIM_STATIONS[stationIdx].label}
        </h2>
      </div>

      <div className="station-switcher" role="tablist" aria-label="Simulation stations">
        {SIM_STATIONS.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            role="tab"
            aria-selected={idx === stationIdx}
            onClick={() => jumpToStation(idx)}
            className={`station-pill ${idx === stationIdx ? 'active' : idx < stationIdx ? 'done' : ''}`}
            title={st.label}
          >
            <span>{st.icon}</span>
            <span className="station-pill-num">{idx + 1}</span>
          </button>
        ))}
      </div>

      <div className="sim-shell-card">
        <CurrentStation
          key={stationIdx}
          onComplete={handleStationComplete}
          playVoice={playVoice}
        />
      </div>

      <div className="simulate-footer-nav">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={stationIdx === 0}
          onClick={() => jumpToStation(stationIdx - 1)}
        >
          <ArrowLeft size={16} /> Prev Station
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            stopVoice();
            onNext();
          }}
        >
          Go to Practice <ArrowRight size={16} />
        </button>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={stationIdx === SIM_STATIONS.length - 1}
          onClick={() => jumpToStation(stationIdx + 1)}
        >
          Next Station <ArrowRight size={16} />
        </button>
      </div>
    </motion.section>
  );
}

/* ─── PRACTICE (10 Worlds × 10 Questions = 100 Questions + Hints) ─── */
function Practice({ worldProgress, onRecordWorldScore, onFinishAll }) {
  const [activeWorldId, setActiveWorldId] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const [showHint, setShowHint] = useState(false);
  const [worldDone, setWorldDone] = useState(false);
  const timerRef = useRef(null);

  const clearPendingTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => {
    clearPendingTimer();
    stopVoice();
  }, []);

  const activeWorld = PRACTICE_WORLDS.find((w) => w.id === activeWorldId) || null;
  const currentQ = activeWorld ? activeWorld.questions[qIdx] : null;

  // Play the current question narration whenever entering a question
  useEffect(() => {
    if (!activeWorld || worldDone || !currentQ) return;
    playVoice(currentQ.id);
    return () => stopVoice();
  }, [activeWorld, worldDone, currentQ]);

  const startWorld = (worldId) => {
    clearPendingTimer();
    stopVoice();
    setActiveWorldId(worldId);
    setQIdx(0);
    setScore(0);
    setSelectedOpt(null);
    setFeedback(null);
    setShowHint(false);
    setWorldDone(false);
  };

  const exitToMap = () => {
    clearPendingTimer();
    stopVoice();
    setActiveWorldId(null);
    setWorldDone(false);
    setFeedback(null);
    setSelectedOpt(null);
    setShowHint(false);
  };

  const advanceQuestion = (finalScore) => {
    clearPendingTimer();
    if (!activeWorld) return;
    if (qIdx < activeWorld.questions.length - 1) {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
      setFeedback(null);
      setShowHint(false);
    } else {
      onRecordWorldScore(activeWorld.id, finalScore, activeWorld.questions.length);
      setWorldDone(true);
      playVoice('world_complete');
    }
  };

  const handleOptionClick = (opt) => {
    if (feedback || !currentQ) return;
    const isCorrect = opt === currentQ.answer;
    const nextScore = isCorrect ? score + 1 : score;
    setSelectedOpt(opt);
    setFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      setScore(nextScore);
      playVoice('correct');
    } else {
      playVoice('wrong');
      setShowHint(true);
    }

    timerRef.current = setTimeout(() => {
      advanceQuestion(nextScore);
    }, isCorrect ? 1800 : 3200);
  };

  const toggleHint = () => {
    if (!currentQ) return;
    const next = !showHint;
    setShowHint(next);
    if (next) {
      playVoice(currentQ.hintId);
    }
  };

  const totalStars = Object.values(worldProgress).reduce((s, w) => s + (w.stars || 0), 0);
  const completedCount = Object.keys(worldProgress).length;

  // World selection map
  if (!activeWorld) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        className="phase-section practice-phase"
      >
        <div className="practice-map-header">
          <span className="phase-kicker">🎮 Practice Worlds</span>
          <h2 className="practice-title">Choose a World to Play!</h2>
          <p className="practice-subtitle">
            10 Worlds · 10 Unique Questions Each · {TOTAL_PRACTICE_QUESTIONS} Total Challenges
          </p>
          <div className="practice-summary-pills">
            <span className="hud-item"><Star size={16} className="gold-icon" /> {totalStars} / 30 Stars</span>
            <span className="hud-item"><CheckCircle2 size={16} className="green-icon" /> {completedCount} / 10 Worlds</span>
          </div>
        </div>

        <div className="worlds-grid">
          {PRACTICE_WORLDS.map((w) => {
            const p = worldProgress[w.id];
            const stars = p?.stars || 0;
            return (
              <button
                key={w.id}
                type="button"
                className={`world-tile ${p ? 'completed' : ''}`}
                style={{ '--world-color': w.color, '--world-accent': w.accent }}
                onClick={() => startWorld(w.id)}
              >
                <div className="world-tile-top">
                  <span className="world-tile-num">World {w.id}</span>
                  <div className="world-tile-stars" aria-label={`${stars} of 3 stars`}>
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={n <= stars ? 'star-on' : 'star-off'}>★</span>
                    ))}
                  </div>
                </div>
                <div className="world-tile-icon">{w.icon}</div>
                <div className="world-tile-name">{w.name}</div>
                <div className="world-tile-sub">{w.subtitle}</div>
                <div className="world-tile-footer">
                  {p ? `${p.correct}/${p.total} Best` : '10 Questions'}
                  <span className="world-tile-cta">{p ? 'Replay' : 'Play'} →</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="phase-action-row">
          <button type="button" className="btn btn-green" onClick={onFinishAll}>
            Continue to Reflect <ArrowRight size={18} />
          </button>
        </div>
      </motion.section>
    );
  }

  // World complete screen
  if (worldDone) {
    const stars = calcStars(score, activeWorld.questions.length);
    const nextWorld = PRACTICE_WORLDS.find((w) => w.id === activeWorld.id + 1);
    return (
      <motion.section
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className="phase-section practice-phase"
      >
        <div className="world-complete-card">
          <div className="world-complete-icon">{activeWorld.icon}</div>
          <h2 className="world-complete-title">World {activeWorld.id} Complete!</h2>
          <p className="world-complete-name">{activeWorld.name}</p>

          <div className="world-complete-stars">
            {[1, 2, 3].map((n) => (
              <span key={n} className={`world-star ${n <= stars ? 'earned' : ''}`}>⭐</span>
            ))}
          </div>

          <div className="world-complete-score">
            {score} / {activeWorld.questions.length} Correct
          </div>
          <div className="world-complete-xp">+{score * 10} XP Earned!</div>

          <div className="world-complete-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => startWorld(activeWorld.id)}>
              <RotateCcw size={16} /> Replay World
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={exitToMap}>
              All Worlds
            </button>
            {nextWorld ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => startWorld(nextWorld.id)}>
                World {nextWorld.id} <ArrowRight size={16} />
              </button>
            ) : (
              <button type="button" className="btn btn-green btn-sm" onClick={onFinishAll}>
                Finish &amp; Reflect <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </motion.section>
    );
  }

  // Active Quiz Question
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="phase-section practice-phase"
    >
      <div className="quiz-top-hud">
        <button type="button" className="sim-chip-btn" onClick={exitToMap}>
          <ArrowLeft size={16} /> Worlds
        </button>
        <span
          className="play-world-badge"
          style={{ backgroundColor: activeWorld.color }}
        >
          {activeWorld.icon} World {activeWorld.id}: {activeWorld.name}
        </span>
        <div className="hud-item">
          <Star size={16} className="gold-icon" /> {score * 10} XP
        </div>
      </div>

      <div className="quiz-progress-wrap">
        <div className="progress-bar-label">
          <span>Question {qIdx + 1} of {activeWorld.questions.length}</span>
          <span>{Math.round(((qIdx + (feedback ? 1 : 0)) / activeWorld.questions.length) * 100)}%</span>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${((qIdx + (feedback ? 1 : 0)) / activeWorld.questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="quiz-card">
        <div className="quiz-card-toolbar">
          <button
            type="button"
            className="sim-chip-btn"
            onClick={() => playVoice(currentQ.id)}
            aria-label="Read question aloud"
          >
            <Volume2 size={16} /> Listen
          </button>
          <button
            type="button"
            className="sim-chip-btn hint"
            onClick={toggleHint}
            aria-expanded={showHint}
          >
            <Lightbulb size={16} /> {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
        </div>

        <h3 className="quiz-question-text">{currentQ.prompt}</h3>

        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="quiz-hint-panel"
            >
              <div className="quiz-hint-header">
                <span>💡 Hint</span>
                <button
                  type="button"
                  className="hint-audio-mini"
                  onClick={() => playVoice(currentQ.hintId)}
                  aria-label="Listen to hint"
                >
                  <Volume2 size={14} /> Hear Hint
                </button>
              </div>
              <p className="quiz-hint-text">{currentQ.hint}</p>
              <HintVisualAid question={currentQ} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="quiz-options-grid">
          {currentQ.options.map((opt) => {
            const isCorrectOpt = feedback !== null && opt === currentQ.answer;
            const isWrongSelected = feedback === 'wrong' && selectedOpt === opt;
            return (
              <button
                key={`${currentQ.id}-${opt}`}
                type="button"
                disabled={feedback !== null}
                onClick={() => handleOptionClick(opt)}
                className={`quiz-option-btn ${isCorrectOpt ? 'correct' : ''} ${isWrongSelected ? 'wrong' : ''}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Non-overlapping feedback bar rendered BELOW options */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`quiz-feedback-bar ${feedback}`}
          >
            <div className="quiz-feedback-msg">
              {feedback === 'correct'
                ? '🎉 Awesome! Correct answer!'
                : `Not quite! The correct answer is ${currentQ.answer}.`}
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => advanceQuestion(score)}
            >
              {qIdx < activeWorld.questions.length - 1 ? 'Next Question →' : 'See Results →'}
            </button>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}

/* ─── REFLECT ─── */
function Reflect({ totalCorrect, totalStars, worldsCompleted, onRestart, onBackToPractice }) {
  const [journal, setJournal] = useState(() => {
    try {
      return localStorage.getItem(JOURNAL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [saved, setSaved] = useState(false);

  const reflectPrompt = 'Leo the Lion wants to know: What is your favorite addition strategy, and how did it help you solve problems faster?';

  useEffect(() => {
    playVoice('reflect_prompt');
    return () => stopVoice();
  }, []);

  const handleSave = () => {
    try {
      localStorage.setItem(JOURNAL_KEY, journal);
    } catch {
      // ignore
    }
    setSaved(true);
    playVoice('reflect_saved');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="phase-section reflect-phase"
    >
      <div className="reflect-trophy-badge">
        <Trophy size={46} className="gold-icon" />
      </div>
      <h2 className="reflect-title">Case Closed!</h2>
      <p className="reflect-subtitle">Amazing work mastering Adding 1-Digit &amp; 2-Digit Numbers!</p>

      <div className="cert-stats">
        <div className="cert-stat">
          <div className="cert-stat-value gold-text">{totalCorrect * 10}</div>
          <div className="cert-stat-label">Total XP</div>
        </div>
        <div className="cert-stat">
          <div className="cert-stat-value green-text">{worldsCompleted}/10</div>
          <div className="cert-stat-label">Worlds Played</div>
        </div>
        <div className="cert-stat">
          <div className="cert-stat-value gold-text">⭐ {totalStars}/30</div>
          <div className="cert-stat-label">Stars Earned</div>
        </div>
      </div>

      <div className="reflect-card">
        <div className="phase-top-bar">
          <h3 className="reflect-card-title">📓 Detective Journal</h3>
          <button type="button" className="sim-chip-btn" onClick={() => playVoice('reflect_prompt')}>
            <Volume2 size={16} /> Listen
          </button>
        </div>
        <p className="reflect-prompt-text">{reflectPrompt}</p>
        <textarea
          value={journal}
          onChange={(e) => {
            setJournal(e.target.value);
            if (saved) setSaved(false);
          }}
          placeholder="My favorite strategy is Make a Ten because..."
          className="reflect-textarea"
          rows={4}
        />

        {saved && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="reflect-saved-banner">
            ✅ Journal saved! Great reflection!
          </motion.div>
        )}

        <div className="phase-action-row">
          <button type="button" className="btn btn-outline btn-sm" onClick={onBackToPractice}>
            <ArrowLeft size={16} /> Practice More
          </button>
          <button type="button" className="btn btn-green" onClick={handleSave}>
            Save Journal
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onRestart}>
            Home
          </button>
        </div>
      </div>
    </motion.section>
  );
}
