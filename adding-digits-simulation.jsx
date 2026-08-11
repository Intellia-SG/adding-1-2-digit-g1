import { useState, useEffect, useCallback, useRef } from "react";

// ─── QUESTION GENERATOR ─────────────────────────────────────────────────────
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeDistractors(answer) {
  const d = new Set();
  d.add(Math.max(1, answer + 1));
  d.add(Math.max(1, answer - 1));
  d.add(Math.max(1, answer + 10));
  d.add(Math.max(1, answer - 10));
  const arr = [...d].filter(x => x !== answer && x > 0 && x <= 99);
  while (arr.length < 3) {
    const v = randInt(1, 99);
    if (v !== answer && !arr.includes(v)) arr.push(v);
  }
  return arr.slice(0, 3);
}

function genNoRegroup() {
  const ones1 = randInt(0, 7);
  const tens1 = randInt(1, 8);
  const a1 = tens1 * 10 + ones1;
  const a2 = randInt(1, 9 - ones1 || 1);
  const ans = a1 + a2;
  return { id: Math.random(), a1, a2, ans, type: "no-regroup", distractors: makeDistractors(ans) };
}

function genRegroup() {
  const ones1 = randInt(2, 9);
  const tens1 = randInt(1, 8);
  const a1 = tens1 * 10 + ones1;
  const minAdd = 10 - ones1;
  const maxAdd = Math.min(9, 99 - a1);
  if (maxAdd < minAdd) return genNoRegroup();
  const a2 = randInt(minAdd, maxAdd);
  const ans = a1 + a2;
  return { id: Math.random(), a1, a2, ans, type: "regroup", distractors: makeDistractors(ans) };
}

function buildPool(n = 20) {
  const pool = [];
  for (let i = 0; i < n / 2; i++) pool.push(genNoRegroup());
  for (let i = 0; i < n / 2; i++) pool.push(genRegroup());
  return pool.sort(() => Math.random() - 0.5);
}

function shuffleOptions(q) {
  const all = [q.ans, ...q.distractors.slice(0, 3)].sort(() => Math.random() - 0.5);
  return all;
}

// ─── MASCOT SVG ─────────────────────────────────────────────────────────────
function Mascot({ mood = "happy", size = 80 }) {
  const face = {
    happy: (
      <>
        <ellipse cx="30" cy="38" rx="7" ry="8" fill="#5C3317" />
        <ellipse cx="30" cy="38" rx="5" ry="6" fill="#E8C07D" />
        <circle cx="26" cy="36" r="2" fill="#1a1a1a" />
        <circle cx="34" cy="36" r="2" fill="#1a1a1a" />
        <path d="M24 43 Q30 48 36 43" stroke="#1a1a1a" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="23" cy="35" r="1" fill="white" />
        <circle cx="33" cy="35" r="1" fill="white" />
      </>
    ),
    sad: (
      <>
        <ellipse cx="30" cy="38" rx="7" ry="8" fill="#5C3317" />
        <ellipse cx="30" cy="38" rx="5" ry="6" fill="#E8C07D" />
        <circle cx="26" cy="36" r="2" fill="#1a1a1a" />
        <circle cx="34" cy="36" r="2" fill="#1a1a1a" />
        <path d="M24 46 Q30 42 36 46" stroke="#1a1a1a" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M23 33 Q26 31 29 33" stroke="#1a1a1a" strokeWidth="1.5" fill="none" />
        <path d="M31 33 Q34 31 37 33" stroke="#1a1a1a" strokeWidth="1.5" fill="none" />
      </>
    ),
    excited: (
      <>
        <ellipse cx="30" cy="38" rx="7" ry="8" fill="#5C3317" />
        <ellipse cx="30" cy="38" rx="5" ry="6" fill="#E8C07D" />
        <ellipse cx="26" cy="36" rx="3" ry="3" fill="#1a1a1a" />
        <ellipse cx="34" cy="36" rx="3" ry="3" fill="#1a1a1a" />
        <path d="M24 43 Q30 50 36 43" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="35" r="1.5" fill="white" />
        <circle cx="32" cy="35" r="1.5" fill="white" />
      </>
    ),
  }[mood];
  return (
    <svg width={size} height={size} viewBox="0 0 60 70" fill="none">
      <ellipse cx="30" cy="62" rx="15" ry="5" fill="#D4A843" opacity="0.3" />
      <ellipse cx="30" cy="38" rx="18" ry="20" fill="#C68642" />
      <ellipse cx="30" cy="36" rx="14" ry="16" fill="#D4A843" />
      <ellipse cx="10" cy="22" rx="9" ry="11" fill="#C68642" />
      <ellipse cx="50" cy="22" rx="9" ry="11" fill="#C68642" />
      <ellipse cx="10" cy="22" rx="6" ry="8" fill="#E8C07D" />
      <ellipse cx="50" cy="22" rx="6" ry="8" fill="#E8C07D" />
      <ellipse cx="30" cy="14" rx="14" ry="16" fill="#C68642" />
      <ellipse cx="30" cy="12" rx="10" ry="12" fill="#D4A843" />
      {face}
    </svg>
  );
}

// ─── CONFETTI ────────────────────────────────────────────────────────────────
function Confetti({ active }) {
  const pieces = Array.from({ length: 18 }, (_, i) => ({
    color: ["#FFD166", "#06D6A0", "#EF476F", "#118AB2", "#8338EC"][i % 5],
    x: 10 + (i * 5.2),
    delay: (i * 0.05),
    rot: i * 20
  }));
  if (!active) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {pieces.map((p, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${p.x}%`,
          top: "-8px",
          width: "10px",
          height: "10px",
          background: p.color,
          borderRadius: i % 3 === 0 ? "50%" : "2px",
          animation: `confettiFall 1.2s ease-in ${p.delay}s both`,
          transform: `rotate(${p.rot}deg)`
        }} />
      ))}
    </div>
  );
}

// ─── STAR COMPONENT ──────────────────────────────────────────────────────────
function Star({ filled, size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <polygon
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
        fill={filled ? "#FFD166" : "none"}
        stroke={filled ? "#F4A100" : "#ccc"}
        strokeWidth="1.5"
      />
    </svg>
  );
}

// ─── PROGRESS BAR ───────────────────────────────────────────────────────────
function ProgressBar({ current, total, color = "#06D6A0" }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div style={{ background: "#e8f4f0", borderRadius: 99, height: 12, overflow: "hidden" }}>
      <div style={{
        height: "100%", width: `${pct}%`, background: color,
        borderRadius: 99, transition: "width 0.5s ease"
      }} />
    </div>
  );
}

// ─── BASE-10 BLOCKS ─────────────────────────────────────────────────────────
function TenBlock({ color = "#2D6A4F" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, alignItems: "center" }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} style={{
          width: 16, height: 16, background: color,
          borderRadius: 3, border: "1.5px solid rgba(0,0,0,0.15)"
        }} />
      ))}
    </div>
  );
}

function OneBlock({ color = "#06D6A0" }) {
  return (
    <div style={{
      width: 20, height: 20, background: color,
      borderRadius: 4, border: "1.5px solid rgba(0,0,0,0.15)"
    }} />
  );
}

// ─── CONCRETE SIMULATION ─────────────────────────────────────────────────────
function ConcreteSim({ a1, a2, onNext }) {
  const tens1 = Math.floor(a1 / 10);
  const ones1 = a1 % 10;
  const [added, setAdded] = useState(0);
  const [regrouped, setRegrouped] = useState(false);
  const needsRegroup = (ones1 + a2) >= 10;
  const onesTotal = ones1 + added;
  const extraTens = regrouped ? 1 : 0;
  const displayOnes = regrouped ? (onesTotal - 10) : onesTotal;
  const displayTens = tens1 + extraTens;
  const done = added === a2;

  function addOne() {
    if (added < a2) {
      const next = added + 1;
      setAdded(next);
      if (needsRegroup && (ones1 + next) >= 10 && !regrouped) {
        setTimeout(() => setRegrouped(true), 400);
      }
    }
  }

  return (
    <div style={{ textAlign: "center" }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1B4332", marginBottom: 8 }}>
        🧱 Stage 1: Concrete — Use Blocks!
      </h3>
      <p style={{ color: "#555", marginBottom: 20, fontSize: 14 }}>
        Click <strong>+1 Cube</strong> to add cubes one by one. Watch what happens!
      </p>

      <div style={{
        display: "flex", justifyContent: "center", gap: 32,
        background: "#f0fdf4", borderRadius: 16, padding: "24px 32px", marginBottom: 20,
        flexWrap: "wrap"
      }}>
        {/* Tens */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#2D6A4F", marginBottom: 8 }}>TENS</div>
          <div style={{ display: "flex", gap: 4, justifyContent: "center", flexWrap: "wrap", minHeight: 40 }}>
            {Array.from({ length: displayTens }).map((_, i) => (
              <TenBlock key={i} color={i >= tens1 ? "#FFD166" : "#2D6A4F"} />
            ))}
            {displayTens === 0 && <span style={{ color: "#aaa", fontSize: 12 }}>—</span>}
          </div>
          <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: "#2D6A4F" }}>{displayTens}</div>
        </div>

        <div style={{ fontSize: 32, alignSelf: "center", color: "#aaa" }}>+</div>

        {/* Ones */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#06D6A0", marginBottom: 8 }}>ONES</div>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(5, 20px)",
            gap: 4, justifyContent: "center", minHeight: 44
          }}>
            {Array.from({ length: displayOnes }).map((_, i) => (
              <OneBlock key={i} color={i >= ones1 ? "#EF476F" : "#06D6A0"} />
            ))}
          </div>
          <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: "#06D6A0" }}>{displayOnes}</div>
        </div>
      </div>

      {regrouped && (
        <div style={{
          background: "#fff3cd", border: "2px solid #FFD166", borderRadius: 12,
          padding: "10px 16px", marginBottom: 16, fontSize: 14, fontWeight: 600, color: "#7d4f00"
        }}>
          ✨ 10 ones = 1 ten! We carried over to the tens column!
        </div>
      )}

      <div style={{ display: "flex", gap: 12, justifyContent: "center", alignItems: "center", marginBottom: 16 }}>
        <button onClick={addOne} disabled={done} style={{
          background: done ? "#ccc" : "#EF476F", color: "white",
          border: "none", borderRadius: 99, padding: "10px 24px",
          fontSize: 16, fontWeight: 700, cursor: done ? "not-allowed" : "pointer"
        }}>
          +1 Cube ({added}/{a2})
        </button>
        {done && (
          <div style={{ fontSize: 18, fontWeight: 800, color: "#2D6A4F" }}>
            = {a1 + a2} 🎉
          </div>
        )}
      </div>

      {done && (
        <button onClick={onNext} style={{
          background: "#2D6A4F", color: "white", border: "none",
          borderRadius: 99, padding: "12px 32px", fontSize: 16, fontWeight: 700, cursor: "pointer"
        }}>
          Next Step →
        </button>
      )}
    </div>
  );
}

// ─── PICTORIAL / BAR MODEL ───────────────────────────────────────────────────
function PictorialSim({ a1, a2, onNext }) {
  const ans = a1 + a2;
  const [step, setStep] = useState(0);
  const maxW = 320;
  const w1 = Math.round((a1 / ans) * maxW);
  const w2 = Math.round((a2 / ans) * maxW);

  return (
    <div style={{ textAlign: "center" }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1B4332", marginBottom: 8 }}>
        🖼️ Stage 2: Pictorial — Bar Model
      </h3>
      <p style={{ color: "#555", marginBottom: 24, fontSize: 14 }}>
        See how the numbers combine using Singapore bar models!
      </p>

      <div style={{
        background: "#f0fdf4", borderRadius: 16, padding: "24px 20px", marginBottom: 20
      }}>
        {/* Number bond */}
        {step >= 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#888", marginBottom: 12 }}>NUMBER BOND</div>
            <svg width={200} height={100} viewBox="0 0 200 100" style={{ overflow: "visible" }}>
              <circle cx={100} cy={20} r={22} fill="#2D6A4F" />
              <text x={100} y={26} textAnchor="middle" fill="white" fontWeight="800" fontSize={16}>{step >= 2 ? ans : "?"}</text>
              <line x1={70} y1={40} x2={40} y2={72} stroke="#ccc" strokeWidth={2} />
              <line x1={130} y1={40} x2={160} y2={72} stroke="#ccc" strokeWidth={2} />
              <circle cx={40} cy={80} r={18} fill="#118AB2" />
              <text x={40} y={86} textAnchor="middle" fill="white" fontWeight="800" fontSize={14}>{a1}</text>
              <circle cx={160} cy={80} r={18} fill="#EF476F" />
              <text x={160} y={86} textAnchor="middle" fill="white" fontWeight="800" fontSize={14}>{a2}</text>
            </svg>
          </div>
        )}

        {/* Bar model */}
        <div style={{ fontSize: 13, fontWeight: 700, color: "#888", marginBottom: 12 }}>BAR MODEL</div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div>
            <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
              <div style={{
                width: w1, height: 36, background: "#118AB2",
                borderRadius: "6px 0 0 6px", display: "flex", alignItems: "center",
                justifyContent: "center", color: "white", fontWeight: 800, fontSize: 15,
                transition: "all 0.5s"
              }}>{a1}</div>
              {step >= 1 && (
                <div style={{
                  width: w2, height: 36, background: "#EF476F",
                  borderRadius: "0 6px 6px 0", display: "flex", alignItems: "center",
                  justifyContent: "center", color: "white", fontWeight: 800, fontSize: 15
                }}>{a2}</div>
              )}
            </div>
            {step >= 2 && (
              <div style={{
                width: w1 + w2 + 4, height: 36, background: "#2D6A4F",
                borderRadius: 6, display: "flex", alignItems: "center",
                justifyContent: "center", color: "white", fontWeight: 800, fontSize: 18
              }}>{ans}</div>
            )}
            <div style={{ display: "flex", gap: 12, marginTop: 8, justifyContent: "center", fontSize: 13, color: "#555" }}>
              <span style={{ color: "#118AB2" }}>■ {a1}</span>
              <span>+</span>
              <span style={{ color: "#EF476F" }}>■ {a2}</span>
              {step >= 2 && <><span>=</span><span style={{ color: "#2D6A4F", fontWeight: 700 }}>■ {ans}</span></>}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        {step < 2 ? (
          <button onClick={() => setStep(s => s + 1)} style={{
            background: "#118AB2", color: "white", border: "none",
            borderRadius: 99, padding: "10px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer"
          }}>
            {step === 0 ? "Add the second bar →" : "Show total →"}
          </button>
        ) : (
          <button onClick={onNext} style={{
            background: "#2D6A4F", color: "white", border: "none",
            borderRadius: 99, padding: "12px 32px", fontSize: 16, fontWeight: 700, cursor: "pointer"
          }}>
            Next Step →
          </button>
        )}
      </div>
    </div>
  );
}

// ─── ABSTRACT / COLUMN ADDITION ──────────────────────────────────────────────
function AbstractSim({ a1, a2, onNext }) {
  const ans = a1 + a2;
  const tens1 = Math.floor(a1 / 10);
  const ones1 = a1 % 10;
  const onesSum = ones1 + a2;
  const needsRegroup = onesSum >= 10;
  const carryVal = needsRegroup ? 1 : 0;
  const ansOnes = onesSum % 10;
  const ansTens = tens1 + carryVal;
  const [step, setStep] = useState(0);

  const steps = [
    `Look at the ones column: ${ones1} + ${a2} = ${onesSum}${needsRegroup ? " (more than 9! We carry 1 ten)" : ""}`,
    needsRegroup
      ? `Carry the 1 to the tens column. Write ${ansOnes} in ones.`
      : `Write ${ansOnes} in the ones column.`,
    `Now add the tens: ${tens1}${needsRegroup ? " + 1 (carry)" : ""} = ${ansTens}. Answer: ${ans}! 🎉`
  ];

  return (
    <div style={{ textAlign: "center" }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1B4332", marginBottom: 8 }}>
        🔢 Stage 3: Abstract — Column Addition
      </h3>
      <p style={{ color: "#555", marginBottom: 20, fontSize: 14 }}>
        Watch how we add step by step in the columns!
      </p>

      <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
        <div style={{
          background: "#f0fdf4", borderRadius: 16, padding: "24px 40px",
          fontFamily: "'Courier New', monospace", fontSize: 28, fontWeight: 800
        }}>
          {/* Carry row */}
          <div style={{ display: "flex", gap: 16, justifyContent: "flex-end", minHeight: 32, alignItems: "center" }}>
            <span style={{ color: step >= 1 && needsRegroup ? "#EF476F" : "transparent", fontSize: 18, fontWeight: 700 }}>
              {carryVal}
            </span>
            <span style={{ color: "transparent" }}>0</span>
          </div>
          {/* a1 */}
          <div style={{ display: "flex", gap: 16, justifyContent: "flex-end", color: "#118AB2" }}>
            <span>{tens1}</span>
            <span style={{ color: step >= 0 ? "#06D6A0" : "#118AB2" }}>{ones1}</span>
          </div>
          {/* a2 */}
          <div style={{ display: "flex", gap: 16, justifyContent: "flex-end", alignItems: "center" }}>
            <span style={{ fontSize: 16, marginRight: 4, color: "#888" }}>+</span>
            <span style={{ color: "transparent" }}>0</span>
            <span style={{ color: step >= 0 ? "#EF476F" : "#888" }}>{a2}</span>
          </div>
          {/* Divider */}
          <div style={{ borderTop: "3px solid #2D6A4F", margin: "8px 0" }} />
          {/* Answer */}
          <div style={{ display: "flex", gap: 16, justifyContent: "flex-end", color: "#2D6A4F" }}>
            <span style={{ opacity: step >= 2 ? 1 : 0, transition: "opacity 0.4s" }}>{ansTens}</span>
            <span style={{ opacity: step >= 1 ? 1 : 0, transition: "opacity 0.4s" }}>{ansOnes}</span>
          </div>
        </div>
      </div>

      {/* Step tooltip */}
      <div style={{
        background: "#e8f4f0", borderRadius: 12, padding: "12px 20px",
        fontSize: 15, color: "#1B4332", marginBottom: 20, fontWeight: 600, maxWidth: 360, margin: "0 auto 20px"
      }}>
        💬 {steps[Math.min(step, 2)]}
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        {step < 2 ? (
          <button onClick={() => setStep(s => s + 1)} style={{
            background: "#8338EC", color: "white", border: "none",
            borderRadius: 99, padding: "10px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer"
          }}>
            Next Step →
          </button>
        ) : (
          <button onClick={onNext} style={{
            background: "#2D6A4F", color: "white", border: "none",
            borderRadius: 99, padding: "12px 32px", fontSize: 16, fontWeight: 700, cursor: "pointer"
          }}>
            Start Practice! 🚀
          </button>
        )}
      </div>
    </div>
  );
}

// ─── QUESTION CARD ───────────────────────────────────────────────────────────
function QuestionCard({ q, qNum, total, onAnswer, streak }) {
  const [selected, setSelected] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [shake, setShake] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const options = useRef(shuffleOptions(q));

  useEffect(() => {
    options.current = shuffleOptions(q);
    setSelected(null);
    setShowFeedback(false);
    setAttempts(0);
    setShowHint(false);
    setShake(false);
    setConfetti(false);
  }, [q.id]);

  function handleSelect(opt) {
    if (showFeedback && selected === q.ans) return;
    setSelected(opt);
    setShowFeedback(true);
    if (opt === q.ans) {
      setConfetti(true);
      setTimeout(() => {
        setConfetti(false);
        onAnswer(true, attempts);
      }, 1000);
    } else {
      setShake(true);
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 2) setShowHint(true);
      setTimeout(() => {
        setShake(false);
        setShowFeedback(false);
        setSelected(null);
      }, 800);
    }
  }

  const isRegroup = q.type === "regroup";

  return (
    <div style={{ position: "relative" }}>
      <Confetti active={confetti} />
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{
          background: isRegroup ? "#fff0f5" : "#e8fff5",
          color: isRegroup ? "#c9184a" : "#2D6A4F",
          borderRadius: 99, padding: "4px 14px", fontSize: 12, fontWeight: 700
        }}>
          {isRegroup ? "🔥 With Carrying" : "⭐ No Carrying"}
        </span>
        {streak >= 3 && (
          <span style={{
            background: "#fff3cd", color: "#856404",
            borderRadius: 99, padding: "4px 12px", fontSize: 12, fontWeight: 700
          }}>
            🔥 {streak} Streak!
          </span>
        )}
        <span style={{ fontSize: 13, color: "#888", fontWeight: 600 }}>Q{qNum}/{total}</span>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 20 }}>
        <ProgressBar current={qNum - 1} total={total} />
      </div>

      {/* Question */}
      <div style={{
        background: "#f0fdf4", borderRadius: 16, padding: "28px 20px",
        textAlign: "center", marginBottom: 24,
        animation: shake ? "shake 0.5s ease" : "none"
      }}>
        <div style={{
          fontSize: 52, fontWeight: 900, color: "#1B4332",
          fontFamily: "'Courier New', monospace", letterSpacing: 4
        }}>
          {q.a1} + {q.a2} = ?
        </div>
        <div style={{ fontSize: 14, color: "#888", marginTop: 8 }}>
          {isRegroup ? "Hint: Think about carrying!" : "Add the ones first!"}
        </div>
      </div>

      {/* Hint panel */}
      {showHint && (
        <div style={{
          background: "#fff3cd", border: "1.5px solid #FFD166",
          borderRadius: 12, padding: "12px 16px", marginBottom: 16,
          fontSize: 14, color: "#7d4f00", fontWeight: 600
        }}>
          💡 <strong>Hint:</strong> {q.a1} = {Math.floor(q.a1/10)} tens and {q.a1 % 10} ones.
          {q.a1 % 10} + {q.a2} = {q.a1 % 10 + q.a2}.
          {isRegroup ? ` That's more than 9! Carry 1 ten. Ones = ${(q.a1 % 10 + q.a2) % 10}.` : ""}
        </div>
      )}

      {/* Options */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {options.current.map((opt, i) => {
          const isCorrect = opt === q.ans;
          const isSelected = selected === opt;
          let bg = "white", border = "2px solid #e0e0e0", color = "#333";
          if (showFeedback && isSelected) {
            if (isCorrect) { bg = "#e8fff5"; border = "2px solid #2D6A4F"; color = "#2D6A4F"; }
            else { bg = "#fff0f0"; border = "2px solid #EF476F"; color = "#EF476F"; }
          }
          if (showFeedback && !isSelected && isCorrect && selected !== null) {
            // don't reveal correct to avoid spoiling after wrong
          }
          return (
            <button key={i} onClick={() => handleSelect(opt)} style={{
              background: bg, border, color, borderRadius: 14,
              padding: "18px 12px", fontSize: 26, fontWeight: 800, cursor: "pointer",
              transition: "all 0.2s", fontFamily: "'Courier New', monospace",
              transform: isSelected && showFeedback && isCorrect ? "scale(1.05)" : "scale(1)"
            }}>
              {opt}
              {showFeedback && isSelected && isCorrect && " ✓"}
              {showFeedback && isSelected && !isCorrect && " ✗"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── RESULTS SCREEN ──────────────────────────────────────────────────────────
function ResultsScreen({ score, total, elapsedMs, onRetry, onLearn }) {
  const pct = Math.round((score / total) * 100);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
  const mins = Math.floor(elapsedMs / 60000);
  const secs = Math.floor((elapsedMs % 60000) / 1000);
  const badge = pct === 100 ? "🏆 Perfect Score!" : pct >= 90 ? "🥇 Outstanding!" : pct >= 70 ? "🥈 Well Done!" : pct >= 50 ? "🥉 Good Try!" : "💪 Keep Practising!";

  return (
    <div style={{ textAlign: "center", padding: "20px 0" }}>
      <div style={{ fontSize: 56, marginBottom: 8 }}>
        {pct >= 90 ? "🎉" : pct >= 70 ? "😊" : "😅"}
      </div>
      <h2 style={{ fontSize: 28, fontWeight: 900, color: "#1B4332", marginBottom: 4 }}>
        {badge}
      </h2>
      <p style={{ color: "#666", marginBottom: 20, fontSize: 15 }}>
        You answered {score} out of {total} questions correctly!
      </p>

      {/* Stars */}
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 24 }}>
        {[1, 2, 3].map(n => <Star key={n} filled={n <= stars} size={40} />)}
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Score", value: `${pct}%`, color: "#2D6A4F" },
          { label: "Correct", value: `${score}/${total}`, color: "#118AB2" },
          { label: "Time", value: `${mins}:${secs.toString().padStart(2,"0")}`, color: "#8338EC" },
        ].map(s => (
          <div key={s.label} style={{
            background: "#f8f9fa", borderRadius: 14, padding: "16px 12px"
          }}>
            <div style={{ fontSize: 11, color: "#888", fontWeight: 700, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div style={{ marginBottom: 24 }}>
        {score === total && (
          <span style={{
            background: "#fff3cd", color: "#7d4f00",
            borderRadius: 99, padding: "6px 16px", fontSize: 13, fontWeight: 700
          }}>
            🌟 Perfect Score Badge
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={onRetry} style={{
          background: "#EF476F", color: "white", border: "none",
          borderRadius: 99, padding: "12px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer"
        }}>
          🔄 Try Again
        </button>
        <button onClick={onLearn} style={{
          background: "#2D6A4F", color: "white", border: "none",
          borderRadius: 99, padding: "12px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer"
        }}>
          📚 Review Lesson
        </button>
      </div>

      <div style={{ marginTop: 20, fontSize: 13, color: "#888" }}>
        <a href="https://intelliasg.com/courses/grade-1-math/" style={{ color: "#2D6A4F", fontWeight: 600 }}>
          ← Back to Grade 1 Math Course
        </a>
      </div>
    </div>
  );
}

// ─── INTRO SCREEN ────────────────────────────────────────────────────────────
function IntroScreen({ onStart }) {
  return (
    <div style={{ textAlign: "center", padding: "20px 0" }}>
      <div style={{ marginBottom: 12 }}>
        <Mascot mood="excited" size={100} />
      </div>
      <h1 style={{
        fontSize: 28, fontWeight: 900, color: "#1B4332",
        lineHeight: 1.2, marginBottom: 8
      }}>
        Adding 1-Digit &amp;<br />2-Digit Numbers
      </h1>
      <div style={{
        display: "inline-block", background: "#e8f4f0",
        borderRadius: 99, padding: "4px 16px", fontSize: 13,
        color: "#2D6A4F", fontWeight: 700, marginBottom: 16
      }}>
        📚 Grade 1 Maths · Singapore MOE Curriculum
      </div>
      <p style={{ color: "#555", fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
        Hi! I'm <strong>Koko</strong> 🐒 Let's learn to add numbers like <strong>23 + 6</strong> and <strong>27 + 5</strong>!
        We'll use <em>blocks</em>, <em>bar models</em>, and <em>column addition</em> — then practise with 10 fun questions!
      </p>

      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
        {[
          { icon: "🧱", label: "Concrete Blocks", color: "#e8fff5" },
          { icon: "📊", label: "Bar Models", color: "#e8f0ff" },
          { icon: "🔢", label: "Column Addition", color: "#fff0e8" },
          { icon: "🎯", label: "10 Practice Questions", color: "#fff5e8" },
        ].map(f => (
          <div key={f.label} style={{
            background: f.color, borderRadius: 12, padding: "10px 16px",
            fontSize: 13, fontWeight: 600, color: "#333"
          }}>
            {f.icon} {f.label}
          </div>
        ))}
      </div>

      <div style={{
        background: "#fff3cd", borderRadius: 12, padding: "12px 20px",
        marginBottom: 24, fontSize: 14, color: "#7d4f00", fontWeight: 600
      }}>
        🎖️ Earn up to <strong>3 Stars</strong> and unlock trophies by scoring 90%+!
      </div>

      <button onClick={onStart} style={{
        background: "linear-gradient(135deg, #2D6A4F, #06D6A0)",
        color: "white", border: "none", borderRadius: 99,
        padding: "16px 48px", fontSize: 20, fontWeight: 900, cursor: "pointer",
        boxShadow: "0 4px 16px rgba(6,214,160,0.3)"
      }}>
        🚀 Start Learning!
      </button>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
const PHASES = ["intro", "learn-concrete", "learn-pictorial", "learn-abstract", "quiz", "results"];

export default function App() {
  const [phase, setPhase] = useState("intro");
  const [learnQ] = useState(() => genRegroup());
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [mascotMood, setMascotMood] = useState("happy");

  function startQuiz() {
    const pool = buildPool(20);
    setQuestions(pool.slice(0, 10));
    setQIndex(0);
    setScore(0);
    setStreak(0);
    setStartTime(Date.now());
    setPhase("quiz");
  }

  function handleAnswer(correct, attempts) {
    if (correct) {
      setScore(s => s + 1);
      setStreak(s => s + 1);
      setMascotMood("excited");
    } else {
      setStreak(0);
      setMascotMood("sad");
    }
    setTimeout(() => setMascotMood("happy"), 1200);

    const next = qIndex + 1;
    if (next >= questions.length) {
      setElapsed(Date.now() - startTime);
      setPhase("results");
    } else {
      setQIndex(next);
    }
  }

  function retry() {
    startQuiz();
  }

  function goLearn() {
    setPhase("learn-concrete");
  }

  const cardStyle = {
    maxWidth: 520, margin: "0 auto",
    background: "white", borderRadius: 24,
    padding: "28px 24px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)"
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0fdf4 0%, #e8f4ff 50%, #fdf0ff 100%)",
      fontFamily: "'Nunito', 'Segoe UI', sans-serif"
    }}>
      {/* Inject keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Fredoka+One&display=swap');
        @keyframes confettiFall {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(380px) rotate(720deg); opacity: 0; }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        @keyframes popIn {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        * { box-sizing: border-box; }
        button:hover { filter: brightness(1.05); }
        button:active { transform: scale(0.97); }
      `}</style>

      {/* Header */}
      <div style={{
        background: "white", borderBottom: "1px solid #e8f4f0",
        padding: "12px 24px", display: "flex", alignItems: "center",
        justifyContent: "space-between"
      }}>
        <a href="https://intelliasg.com" style={{ textDecoration: "none" }}>
          <span style={{ fontFamily: "'Fredoka One', sans-serif", fontSize: 22, color: "#2D6A4F", fontWeight: 400 }}>
            Intellia<span style={{ color: "#06D6A0" }}>SG</span>
          </span>
        </a>
        <div style={{ fontSize: 12, color: "#888" }}>
          <a href="https://intelliasg.com/courses/grade-1-math/" style={{ color: "#2D6A4F", fontWeight: 600, textDecoration: "none" }}>
            Grade 1 Math
          </a>
          <span style={{ margin: "0 6px", color: "#ccc" }}>›</span>
          <span style={{ color: "#888" }}>Adding 1 &amp; 2-Digit Numbers</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Mascot mood={mascotMood} size={36} />
          {phase === "quiz" && (
            <span style={{
              background: "#e8fff5", color: "#2D6A4F",
              borderRadius: 99, padding: "4px 12px", fontSize: 13, fontWeight: 700
            }}>
              ⭐ {score}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "32px 16px" }}>
        {/* Phase nav pills */}
        {phase !== "intro" && phase !== "results" && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
            {[
              { id: "learn-concrete", label: "🧱 Concrete" },
              { id: "learn-pictorial", label: "📊 Pictorial" },
              { id: "learn-abstract", label: "🔢 Abstract" },
              { id: "quiz", label: "🎯 Practice" },
            ].map(p => (
              <div key={p.id} style={{
                padding: "6px 16px", borderRadius: 99, fontSize: 13, fontWeight: 700,
                background: phase === p.id ? "#2D6A4F" : "#e8f4f0",
                color: phase === p.id ? "white" : "#888"
              }}>
                {p.label}
              </div>
            ))}
          </div>
        )}

        <div style={cardStyle}>
          {phase === "intro" && <IntroScreen onStart={() => setPhase("learn-concrete")} />}

          {phase === "learn-concrete" && (
            <ConcreteSim a1={learnQ.a1} a2={learnQ.a2} onNext={() => setPhase("learn-pictorial")} />
          )}

          {phase === "learn-pictorial" && (
            <PictorialSim a1={learnQ.a1} a2={learnQ.a2} onNext={() => setPhase("learn-abstract")} />
          )}

          {phase === "learn-abstract" && (
            <AbstractSim a1={learnQ.a1} a2={learnQ.a2} onNext={startQuiz} />
          )}

          {phase === "quiz" && questions.length > 0 && (
            <QuestionCard
              q={questions[qIndex]}
              qNum={qIndex + 1}
              total={questions.length}
              onAnswer={handleAnswer}
              streak={streak}
            />
          )}

          {phase === "results" && (
            <ResultsScreen
              score={score}
              total={questions.length}
              elapsedMs={elapsed}
              onRetry={retry}
              onLearn={goLearn}
            />
          )}
        </div>

        {/* Singapore MOE badge */}
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <span style={{
            background: "white", border: "1px solid #e0e0e0",
            borderRadius: 99, padding: "6px 16px", fontSize: 12,
            color: "#888", fontWeight: 600
          }}>
            📋 Aligned to Singapore MOE Primary 1 Maths Syllabus
          </span>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        textAlign: "center", padding: "20px", fontSize: 12,
        color: "#aaa", borderTop: "1px solid #f0f0f0", background: "white"
      }}>
        © 2026 Intellia SG. All rights reserved. |{" "}
        <a href="https://intelliasg.com/courses/grade-1-math/" style={{ color: "#2D6A4F" }}>
          Grade 1 Math Course
        </a>
      </div>
    </div>
  );
}
