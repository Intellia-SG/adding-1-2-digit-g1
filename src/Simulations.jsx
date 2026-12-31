import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Lightbulb, RotateCcw } from 'lucide-react';
import { MonsterChefSVG } from './components/MathVisuals';
import chestGif from './assets/chest.gif';

function useSafeTimeout() {
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const schedule = (fn, ms) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      fn();
    }, ms);
  };

  const cancel = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return { schedule, cancel };
}

function SimToolbar({ round, totalRounds, audioId, hintId, hintText, playVoice }) {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="sim-toolbar">
      <div className="sim-toolbar-row">
        <span className="sim-round-pill">Round {round + 1} of {totalRounds}</span>
        <div className="sim-toolbar-actions">
          <button
            type="button"
            className="sim-chip-btn"
            onClick={() => playVoice(audioId)}
            aria-label="Replay instructions"
          >
            <Volume2 size={16} /> Listen
          </button>
          <button
            type="button"
            className="sim-chip-btn hint"
            onClick={() => {
              const next = !showHint;
              setShowHint(next);
              if (next) playVoice(hintId);
            }}
            aria-expanded={showHint}
          >
            <Lightbulb size={16} /> {showHint ? 'Hide Hint' : 'Hint'}
          </button>
        </div>
      </div>
      {showHint && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="sim-hint-banner"
        >
          💡 {hintText}
        </motion.div>
      )}
    </div>
  );
}

/* ─── Station 1: Make a Ten Blocks ─── */
export function SimMakeTen({ onComplete, playVoice }) {
  const rounds = [
    { a: 8, b: 5, target: 2 },
    { a: 9, b: 4, target: 1 },
  ];
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [answered, setAnswered] = useState(false);
  const { schedule, cancel } = useSafeTimeout();
  const { a, b, target } = rounds[round];

  useEffect(() => {
    playVoice(`sim_st1_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const handleBlockClick = () => {
    if (answered || placed >= target) return;
    const nextPlaced = placed + 1;
    setPlaced(nextPlaced);
    if (nextPlaced === target) {
      setAnswered(true);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setPlaced(0);
          setAnswered(false);
        } else {
          onComplete();
        }
      }, 2200);
    }
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st1-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st1_r${round + 1}`}
        hintId="sim_st1_hint"
        hintText={`The blue box needs ${target} more ${target === 1 ? 'block' : 'blocks'} to make 10. Tap ${target} red ${target === 1 ? 'block' : 'blocks'}!`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">🧱 Make a Ten Blocks</h3>
      <p className="sim-subtitle">
        Tap {target} red {target === 1 ? 'block' : 'blocks'} to fill the 10-frame and solve <strong>{a} + {b}</strong>!
      </p>

      <div className="sim-blocks-layout">
        <div className="sim-frame-box blue">
          <div className="sim-frame-label">{a + placed} / 10</div>
          <div className="sim-grid-5">
            {Array.from({ length: 10 }).map((_, i) => {
              const isBlue = i < a;
              const isMoved = i >= a && i < a + placed;
              return (
                <motion.div
                  key={`b1-${i}`}
                  animate={isMoved ? { scale: [0.6, 1.1, 1] } : {}}
                  className={`sim-block-cell ${isBlue ? 'blue' : isMoved ? 'red-moved' : 'empty'}`}
                />
              );
            })}
          </div>
        </div>

        <span className="sim-op">+</span>

        <div className="sim-frame-box red">
          <div className="sim-frame-label">{b - placed} left</div>
          <div className="sim-grid-5">
            {Array.from({ length: b }).map((_, i) => {
              const isMovedAway = i >= b - placed;
              const canTap = !isMovedAway && !answered;
              return (
                <button
                  key={`b2-${i}`}
                  type="button"
                  onClick={canTap ? handleBlockClick : undefined}
                  disabled={!canTap}
                  aria-label={canTap ? 'Move red block to make ten' : 'Moved block'}
                  className={`sim-block-cell ${isMovedAway ? 'ghost' : 'red-tap'} ${canTap ? 'pulse-hint' : ''}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="sim-status-row">
        {answered ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            10 + {b - target} = {a + b}! 🎉
          </motion.div>
        ) : (
          <div className="sim-helper-pill">
            Moved {placed} of {target} {target === 1 ? 'block' : 'blocks'}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 2: Number Line Jumps ─── */
export function SimNumberLine({ onComplete, playVoice }) {
  const rounds = [
    { start: 12, jump: 5, target: 17 },
    { start: 24, jump: 4, target: 28 },
  ];
  const [round, setRound] = useState(0);
  const [frogStep, setFrogStep] = useState(0);
  const [jumped, setJumped] = useState(false);
  const [wrongVal, setWrongVal] = useState(null);
  const { schedule, cancel } = useSafeTimeout();
  const { start, jump, target } = rounds[round];

  useEffect(() => {
    playVoice(`sim_st2_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const handleLineClick = (val, idx) => {
    if (jumped) return;
    if (val === target) {
      setWrongVal(null);
      setJumped(true);
      setFrogStep(idx);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setFrogStep(0);
          setJumped(false);
          setWrongVal(null);
        } else {
          onComplete();
        }
      }, 2200);
    } else {
      setWrongVal(val);
      playVoice('wrong');
      schedule(() => setWrongVal(null), 900);
    }
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st2-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st2_r${round + 1}`}
        hintId="sim_st2_hint"
        hintText={`Start at ${start}. Count forward ${jump} boxes: ${Array.from({ length: jump }, (_, i) => start + i + 1).join(', ')}.`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">🐸 Number Line Jumps</h3>
      <p className="sim-subtitle">
        Start at <strong>{start}</strong> and jump forward <strong>{jump}</strong>! Tap where the frog lands.
      </p>

      <div className="sim-nline-scroll">
        <div className="sim-nline-track">
          {/* Frog positioned mathematically over cell index using % */}
          <motion.div
            className="sim-frog"
            initial={false}
            animate={{
              left: `${((frogStep + 0.5) / 10) * 100}%`,
              y: jumped ? [0, -34, 0] : 0,
            }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            🐸
          </motion.div>

          <div className="sim-nline-grid">
            {Array.from({ length: 10 }).map((_, i) => {
              const val = start + i;
              const isStart = i === 0;
              const isCorrect = jumped && val === target;
              const isWrong = wrongVal === val;
              const inJumpRange = jumped && i > 0 && i <= jump;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleLineClick(val, i)}
                  disabled={jumped}
                  className={`sim-nline-cell ${isStart ? 'start' : ''} ${inJumpRange ? 'jumped' : ''} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
                  aria-label={`Number ${val}`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="sim-status-row">
        {jumped ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            {start} + {jump} = {target}! 🎊
          </motion.div>
        ) : wrongVal !== null ? (
          <div className="sim-error-banner">
            Not {wrongVal}! Count {jump} hops forward from {start}.
          </div>
        ) : (
          <div className="sim-helper-pill">Tap a number box to jump!</div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 3: Doubles Mirror ─── */
export function SimDoubles({ onComplete, playVoice }) {
  const rounds = [
    { val: 6, emoji: '🍎', label: 'apples' },
    { val: 8, emoji: '🍩', label: 'donuts' },
  ];
  const [round, setRound] = useState(0);
  const [mirrored, setMirrored] = useState(false);
  const { schedule, cancel } = useSafeTimeout();
  const { val, emoji, label } = rounds[round];

  useEffect(() => {
    playVoice(`sim_st3_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const handleMirror = () => {
    if (mirrored) return;
    setMirrored(true);
    playVoice('correct');
    schedule(() => {
      if (round < rounds.length - 1) {
        setRound((r) => r + 1);
        setMirrored(false);
      } else {
        onComplete();
      }
    }, 2400);
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st3-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st3_r${round + 1}`}
        hintId="sim_st3_hint"
        hintText="Tap the glowing blue mirror bar in the center to make an exact twin group!"
        playVoice={playVoice}
      />
      <h3 className="sim-title">🪞 Doubles Mirror</h3>
      <p className="sim-subtitle">
        Tap the glowing mirror to double the <strong>{val} {label}</strong>!
      </p>

      <div className="sim-doubles-layout">
        <div className="sim-doubles-box">
          <div className="sim-frame-label">{val}</div>
          <div className="sim-emoji-grid">
            {Array.from({ length: val }).map((_, i) => (
              <span key={`l-${i}`} className="sim-item-emoji">{emoji}</span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleMirror}
          disabled={mirrored}
          className={`sim-mirror-btn ${!mirrored ? 'pulse-hint' : ''}`}
          aria-label="Tap mirror to double items"
        >
          <span>{mirrored ? '✓' : 'TAP'}</span>
        </button>

        <div className={`sim-doubles-box ${mirrored ? 'revealed' : ''}`}>
          <div className="sim-frame-label">{mirrored ? val : '?'}</div>
          <div className="sim-emoji-grid">
            {mirrored ? (
              Array.from({ length: val }).map((_, i) => (
                <motion.span
                  key={`r-${i}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="sim-item-emoji"
                >
                  {emoji}
                </motion.span>
              ))
            ) : (
              <span className="sim-placeholder-q">?</span>
            )}
          </div>
        </div>
      </div>

      <div className="sim-status-row">
        {mirrored ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            {val} + {val} = {val * 2}! ✨
          </motion.div>
        ) : (
          <div className="sim-helper-pill">{val} + {val} = ?</div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 4: Balance Scale ─── */
export function SimBalanceScale({ onComplete, playVoice }) {
  const rounds = [
    { left: 14, right1: 10, target: 4, opts: [2, 4, 6] },
    { left: 25, right1: 20, target: 5, opts: [3, 5, 8] },
  ];
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState(null);
  const [solved, setSolved] = useState(false);
  const { schedule, cancel } = useSafeTimeout();
  const { left, right1, target, opts } = rounds[round];

  useEffect(() => {
    playVoice(`sim_st4_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const rightTotal = right1 + (picked ?? 0);
  const beamAngle = solved ? 0 : rightTotal < left ? -10 : rightTotal > left ? 10 : 0;

  const handleSelect = (val) => {
    if (solved) return;
    setPicked(val);
    if (val === target) {
      setSolved(true);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setPicked(null);
          setSolved(false);
        } else {
          onComplete();
        }
      }, 2200);
    } else {
      playVoice('wrong');
    }
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st4-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st4_r${round + 1}`}
        hintId="sim_st4_hint"
        hintText={`Count up from ${right1} to ${left}. How many more do you need?`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">⚖️ Balance Scale</h3>
      <p className="sim-subtitle">
        Make both sides equal! <strong>{right1} + ? = {left}</strong>
      </p>

      <div className="sim-scale-stage">
        <motion.div
          className="sim-scale-beam"
          animate={{ rotate: beamAngle }}
          transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        >
          <div className="sim-scale-pan left">
            <span className="sim-pan-val">{left}</span>
          </div>
          <div className="sim-scale-pan right">
            <span className="sim-pan-val">{right1} + {picked ?? '?'}</span>
          </div>
        </motion.div>
        <div className="sim-scale-fulcrum" />
      </div>

      <div className="sim-choice-row">
        {opts.map((o) => {
          const isCorrect = solved && o === target;
          const isWrong = !solved && picked === o;
          return (
            <button
              key={o}
              type="button"
              onClick={() => handleSelect(o)}
              disabled={solved}
              className={`sim-choice-btn ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
            >
              {o}
            </button>
          );
        })}
      </div>

      <div className="sim-status-row">
        {solved ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            Perfect Balance! {right1} + {target} = {left}! ⚖️
          </motion.div>
        ) : picked !== null ? (
          <div className="sim-error-banner">
            {right1} + {picked} = {rightTotal}, which is {rightTotal < left ? 'too light' : 'too heavy'}! Try again.
          </div>
        ) : (
          <div className="sim-helper-pill">Left side is heavier — add weight to the right!</div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 5: Hidden Addend (interactive prediction + chest reveal!) ─── */
export function SimHiddenAddend({ onComplete, playVoice }) {
  const rounds = [
    { total: 20, visible: 15, hidden: 5, opts: [3, 5, 7] },
    { total: 35, visible: 30, hidden: 5, opts: [4, 5, 6] },
  ];
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState(null);
  const [opened, setOpened] = useState(false);
  const { schedule, cancel } = useSafeTimeout();
  const { total, visible, hidden, opts } = rounds[round];

  useEffect(() => {
    playVoice(`sim_st5_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const handleGuess = (val) => {
    if (opened) return;
    setPicked(val);
    if (val === hidden) {
      setOpened(true);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setPicked(null);
          setOpened(false);
        } else {
          onComplete();
        }
      }, 2400);
    } else {
      playVoice('wrong');
    }
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st5-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st5_r${round + 1}`}
        hintId="sim_st5_hint"
        hintText={`Start at ${visible} and count forward to ${total}. How many gems are hiding inside?`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">💎 Hidden Addend</h3>
      <p className="sim-subtitle">
        There are <strong>{total} gems</strong> in total. You see <strong>{visible}</strong>. How many hide inside the chest?
      </p>

      <div className="sim-hidden-row">
        <div className="sim-num-badge blue">{visible}</div>
        <span className="sim-op">+</span>
        <div className={`sim-chest-box ${opened ? 'opened' : ''}`}>
          {opened ? (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="sim-hidden-num">
              {hidden}
            </motion.span>
          ) : (
            <img src={chestGif} alt="Mystery treasure chest" className="sim-chest-img" />
          )}
        </div>
        <span className="sim-op">=</span>
        <div className="sim-num-badge gold">{total}</div>
      </div>

      <div className="sim-choice-row">
        {opts.map((o) => {
          const isCorrect = opened && o === hidden;
          const isWrong = !opened && picked === o;
          return (
            <button
              key={o}
              type="button"
              onClick={() => handleGuess(o)}
              disabled={opened}
              className={`sim-choice-btn ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
            >
              {o}
            </button>
          );
        })}
      </div>

      <div className="sim-status-row">
        {opened ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            You unlocked the chest! {visible} + {hidden} = {total}! 💎
          </motion.div>
        ) : picked !== null ? (
          <div className="sim-error-banner">
            {visible} + {picked} = {visible + picked}. Try another number to reach {total}!
          </div>
        ) : (
          <div className="sim-helper-pill">Pick a number to unlock the chest!</div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 6: Monster Diner ─── */
export function SimMonsterDiner({ onComplete, playVoice }) {
  const rounds = [
    { a: 42, target: 50, opts: [6, 8, 12] },
    { a: 63, target: 70, opts: [5, 7, 9] },
  ];
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState(null);
  const [fed, setFed] = useState(false);
  const { schedule, cancel } = useSafeTimeout();
  const { a, target, opts } = rounds[round];

  useEffect(() => {
    playVoice(`sim_st6_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const handleFeed = (val) => {
    if (fed) return;
    setPicked(val);
    if (a + val === target) {
      setFed(true);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setPicked(null);
          setFed(false);
        } else {
          onComplete();
        }
      }, 2200);
    } else {
      playVoice('wrong');
    }
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st6-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st6_r${round + 1}`}
        hintId="sim_st6_hint"
        hintText={`Look at the ones digit of ${a} (${a % 10}). How many more make 10 to reach ${target}?`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">🍪 Monster Diner</h3>
      <p className="sim-subtitle">
        The monster ate <strong>{a} cookies</strong> and wants exactly <strong>{target}</strong>!
      </p>

      <div className="sim-monster-stage">
        <MonsterChefSVG happy={fed} size={140} />
        <div className="sim-monster-eq">{a} + {fed ? target - a : '?'} = {target}</div>
      </div>

      <div className="sim-choice-row">
        {opts.map((o) => {
          const isCorrect = fed && a + o === target;
          const isWrong = !fed && picked === o;
          return (
            <button
              key={o}
              type="button"
              onClick={() => handleFeed(o)}
              disabled={fed}
              className={`sim-cookie-btn ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
              aria-label={`Feed ${o} cookies`}
            >
              <span>🍪</span>
              <strong>{o}</strong>
            </button>
          );
        })}
      </div>

      <div className="sim-status-row">
        {fed ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            Yummy! {a} + {target - a} = {target}! 🍪
          </motion.div>
        ) : picked !== null ? (
          <div className="sim-error-banner">
            {a} + {picked} = {a + picked}. Try again to make exactly {target}!
          </div>
        ) : (
          <div className="sim-helper-pill">Tap the right cookie plate!</div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 7: Base Ten Blocks (Splitting Numbers) ─── */
export function SimSplitting({ onComplete, playVoice }) {
  const rounds = [
    { val: 35, tens: 3, ones: 5 },
    { val: 52, tens: 5, ones: 2 },
  ];
  const [round, setRound] = useState(0);
  const [tensAdded, setTensAdded] = useState(0);
  const [onesAdded, setOnesAdded] = useState(0);
  const [done, setDone] = useState(false);
  const [tooHighMsg, setTooHighMsg] = useState('');
  const { schedule, cancel } = useSafeTimeout();
  const { val, tens, ones } = rounds[round];
  const currentTotal = tensAdded * 10 + onesAdded;

  useEffect(() => {
    playVoice(`sim_st7_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const checkComplete = (t, o) => {
    if (t === tens && o === ones) {
      setTooHighMsg('');
      setDone(true);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setTensAdded(0);
          setOnesAdded(0);
          setDone(false);
          setTooHighMsg('');
        } else {
          onComplete();
        }
      }, 2400);
    } else if (t > tens || o > ones) {
      playVoice('wrong');
      if (t > tens) setTooHighMsg(`Too many tens! ${val} only needs ${tens} tens.`);
      else setTooHighMsg(`Too many ones! ${val} only needs ${ones} ones.`);
    } else {
      setTooHighMsg('');
    }
  };

  const adjust = (dt, do_) => {
    if (done) return;
    const nt = Math.max(0, Math.min(9, tensAdded + dt));
    const no = Math.max(0, Math.min(9, onesAdded + do_));
    setTensAdded(nt);
    setOnesAdded(no);
    checkComplete(nt, no);
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st7-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st7_r${round + 1}`}
        hintId="sim_st7_hint"
        hintText={`${val} has ${tens} tens (${tens * 10}) and ${ones} ones (${ones}). Use +10 and +1 to build it!`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">🏢 Base Ten Blocks</h3>
      <p className="sim-subtitle">
        Build the number <strong className="text-emerald-400">{val}</strong> by tapping Tens (+10) and Ones (+1)!
      </p>

      <div className="sim-b10-controls">
        <div className="sim-b10-btn-group">
          <button type="button" className="sim-b10-btn ten" onClick={() => adjust(1, 0)} disabled={done || tensAdded >= 9}>
            +10
          </button>
          <button type="button" className="sim-b10-undo" onClick={() => adjust(-1, 0)} disabled={done || tensAdded === 0} aria-label="Remove one ten">
            −10
          </button>
        </div>
        <div className="sim-b10-btn-group">
          <button type="button" className="sim-b10-btn one" onClick={() => adjust(0, 1)} disabled={done || onesAdded >= 9}>
            +1
          </button>
          <button type="button" className="sim-b10-undo" onClick={() => adjust(0, -1)} disabled={done || onesAdded === 0} aria-label="Remove one unit">
            −1
          </button>
        </div>
        <button
          type="button"
          className="sim-chip-btn"
          onClick={() => { if (!done) { setTensAdded(0); setOnesAdded(0); setTooHighMsg(''); } }}
          disabled={done || (tensAdded === 0 && onesAdded === 0)}
        >
          <RotateCcw size={15} /> Clear
        </button>
      </div>

      <div className="sim-b10-stage">
        <div className="sim-b10-zone">
          <div className="sim-frame-label">Tens: {tensAdded} ({tensAdded * 10})</div>
          <div className="sim-rods-area">
            {Array.from({ length: tensAdded }).map((_, i) => (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} key={`t-${i}`} className="sim-ten-rod" />
            ))}
          </div>
        </div>
        <div className="sim-b10-zone">
          <div className="sim-frame-label">Ones: {onesAdded}</div>
          <div className="sim-cubes-area">
            {Array.from({ length: onesAdded }).map((_, i) => (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} key={`o-${i}`} className="sim-one-cube" />
            ))}
          </div>
        </div>
      </div>

      <div className="sim-current-readout">
        {tensAdded * 10} + {onesAdded} = <strong>{currentTotal}</strong>
      </div>

      <div className="sim-status-row">
        {done ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            Perfectly built {val}! 🏢
          </motion.div>
        ) : tooHighMsg ? (
          <div className="sim-error-banner">{tooHighMsg}</div>
        ) : (
          <div className="sim-helper-pill">Target: {val}</div>
        )}
      </div>
    </div>
  );
}

/* ─── Station 8: Ten Frames (Make a Ten) ─── */
export function SimMagicalChest({ onComplete, playVoice }) {
  const rounds = [
    { a: 8, b: 6, total: 14 },
    { a: 9, b: 5, total: 14 },
  ];
  const [round, setRound] = useState(0);
  const [moved, setMoved] = useState(0);
  const [done, setDone] = useState(false);
  const { schedule, cancel } = useSafeTimeout();
  const { a, b, total } = rounds[round];
  const neededToTen = 10 - a;

  useEffect(() => {
    playVoice(`sim_st8_r${round + 1}`);
    return () => cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, playVoice]);

  const handleTapToMove = () => {
    if (done || moved >= neededToTen) return;
    const nextMoved = moved + 1;
    setMoved(nextMoved);
    if (nextMoved === neededToTen) {
      setDone(true);
      playVoice('correct');
      schedule(() => {
        if (round < rounds.length - 1) {
          setRound((r) => r + 1);
          setMoved(0);
          setDone(false);
        } else {
          onComplete();
        }
      }, 2600);
    }
  };

  return (
    <div className="sim-card-inner">
      <SimToolbar
        key={`st8-tb-${round}`}
        round={round}
        totalRounds={rounds.length}
        audioId={`sim_st8_r${round + 1}`}
        hintId="sim_st8_hint"
        hintText={`Tap the ${neededToTen} glowing empty ${neededToTen === 1 ? 'slot' : 'slots'} in the first frame to borrow from ${b} and make 10!`}
        playVoice={playVoice}
      />
      <h3 className="sim-title">🔟 Ten Frames</h3>
      <p className="sim-subtitle">
        Fill the first frame to Make a Ten! Solve <strong>{a} + {b}</strong>
      </p>

      <div className="sim-blocks-layout">
        <div className={`sim-frame-box blue ${done ? 'complete' : ''}`}>
          <div className="sim-frame-label">{a + moved} / 10</div>
          <div className="sim-grid-5">
            {Array.from({ length: 10 }).map((_, i) => {
              const isOriginal = i < a;
              const isFilledMoved = i >= a && i < a + moved;
              const isTargetSlot = i >= a + moved && i < a + neededToTen;
              return (
                <button
                  key={`f1-${i}`}
                  type="button"
                  onClick={isTargetSlot ? handleTapToMove : undefined}
                  disabled={!isTargetSlot}
                  aria-label={isTargetSlot ? 'Tap empty circle to move dot' : 'Ten frame slot'}
                  className={`sim-dot-cell ${isOriginal ? 'blue' : isFilledMoved ? 'pink-moved' : isTargetSlot ? 'target pulse-hint' : 'empty'}`}
                />
              );
            })}
          </div>
        </div>

        <span className="sim-op">+</span>

        <div className="sim-frame-box red">
          <div className="sim-frame-label">{b - moved} left</div>
          <div className="sim-grid-5">
            {Array.from({ length: 10 }).map((_, i) => {
              const hasRed = i < b - moved;
              return (
                <div key={`f2-${i}`} className={`sim-dot-cell ${hasRed ? 'pink' : 'empty'}`} />
              );
            })}
          </div>
        </div>
      </div>

      <div className="sim-status-row">
        {done ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sim-success-banner">
            10 + {b - neededToTen} = {total}! 🌟
          </motion.div>
        ) : (
          <div className="sim-helper-pill">
            Tap the glowing empty circle{neededToTen - moved === 1 ? '' : 's'} ({neededToTen - moved} left)!
          </div>
        )}
      </div>
    </div>
  );
}
