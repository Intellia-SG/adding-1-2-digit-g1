import { motion } from 'framer-motion';

function GemIcon({ color = '#38BDF8', stroke = '#0284C7', size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" style={{ flexShrink: 0 }}>
      <polygon points="8,4 24,4 30,12 16,29 2,12" fill={color} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      <polygon points="8,4 16,12 24,4" fill="rgba(255,255,255,0.45)" />
      <polygon points="2,12 16,12 16,29" fill="rgba(0,0,0,0.08)" />
    </svg>
  );
}

/* Wonder Phase: exact 19 blue stones + 6 red stones -> move 1 to make 20 + 5 = 25 */
export function WonderStonesVisual({ revealed }) {
  return (
    <div className="wonder-stones-board" role="img" aria-label={revealed ? '20 stones plus 5 stones equals 25 stones' : '19 blue stones and 6 red stones'}>
      <div className="stones-group stones-blue-group">
        <div className="stones-group-badge">
          {revealed ? '10 + 10 = 20!' : '19 Blue Stones'}
        </div>
        <div className="stones-frames-row">
          {/* Full Ten Frame 1 (10 blue stones) */}
          <div className="mini-ten-frame">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`b1-${i}`} className="stone-slot filled-blue">
                <span className="stone-dot blue" />
              </div>
            ))}
          </div>
          {/* Ten Frame 2 (9 blue stones + 1 slot that receives 1 red stone) */}
          <div className={`mini-ten-frame ${revealed ? 'frame-complete' : ''}`}>
            {Array.from({ length: 10 }).map((_, i) => {
              const isMovedSlot = i === 9;
              if (isMovedSlot) {
                return (
                  <div key={`b2-${i}`} className={`stone-slot ${revealed ? 'filled-red-moved' : 'empty-target'}`}>
                    {revealed && (
                      <motion.span
                        initial={{ scale: 0, x: 40, y: -15 }}
                        animate={{ scale: 1, x: 0, y: 0 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                        className="stone-dot red"
                      />
                    )}
                  </div>
                );
              }
              return (
                <div key={`b2-${i}`} className="stone-slot filled-blue">
                  <span className="stone-dot blue" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="stones-plus">+</div>

      <div className="stones-group stones-red-group">
        <div className="stones-group-badge red">
          {revealed ? '5 Left Over' : '6 Red Stones'}
        </div>
        <div className="red-stones-grid">
          {Array.from({ length: 6 }).map((_, i) => {
            const movedAway = revealed && i === 0;
            return (
              <div key={`r-${i}`} className={`stone-slot ${movedAway ? 'slot-moved-out' : 'filled-red'}`}>
                {!movedAway && <span className="stone-dot red" />}
              </div>
            );
          })}
        </div>
      </div>

      {revealed && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="wonder-equation-pill"
        >
          19 + 6 &nbsp;→&nbsp; <strong>20 + 5 = 25!</strong>
        </motion.div>
      )}
    </div>
  );
}

/* Story Slide 2: exact 6 + 6 = 12 visual illustration */
export function StoryDoublesVisual() {
  return (
    <div className="story-math-art story-doubles-art" role="img" aria-label="6 blue gems plus 6 blue gems equals 12 blue gems">
      <div className="math-art-caption">Let&apos;s Double the Gems!</div>

      <div className="math-art-top-row">
        <div className="gem-cluster">
          <div className="gem-cluster-num">6</div>
          <div className="gem-grid-3x2">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={`dl-${i}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <GemIcon color="#38BDF8" stroke="#0369A1" size={30} />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="math-art-op">+</div>

        <div className="gem-cluster">
          <div className="gem-cluster-num">6</div>
          <div className="gem-grid-3x2">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={`dr-${i}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.25 + i * 0.05 }}
              >
                <GemIcon color="#38BDF8" stroke="#0369A1" size={30} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="math-art-arrow-down">=</div>

      <div className="gem-total-tray">
        <div className="gem-cluster-num gold">12</div>
        <div className="gem-grid-6x2">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={`dt-${i}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.45 + i * 0.03 }}
            >
              <GemIcon color={i < 6 ? '#38BDF8' : '#60A5FA'} stroke="#0369A1" size={26} />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="math-art-footer-eq">6 + 6 = 12</div>
    </div>
  );
}

/* Story Slide 3: exact 8 + 5 -> 10 + 3 = 13 visual illustration */
export function StoryMakeTenVisual({ showFinalStep = false }) {
  return (
    <div className="story-math-art story-maketen-art" role="img" aria-label="8 green gems plus 5 pink gems equals 10 gems plus 3 pink gems equals 13">
      <div className="math-art-caption">
        {showFinalStep ? '10 + 3 = 13!' : 'Make a Ten: 8 + 5'}
      </div>

      {/* Step 1: 8 green + 5 pink */}
      <div className={`maketen-step-box ${!showFinalStep ? 'highlighted' : ''}`}>
        <div className="maketen-step-tag">Step 1: 8 + 5</div>
        <div className="maketen-row">
          <div className="story-ten-frame">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`mt1-${i}`} className={`story-tf-cell ${i < 8 ? 'filled' : 'empty'}`}>
                {i < 8 && <GemIcon color="#34D399" stroke="#047857" size={22} />}
              </div>
            ))}
          </div>
          <span className="math-art-op sm">+</span>
          <div className="pink-group-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={`pk1-${i}`} className={`story-tf-cell pink-cell ${i >= 3 ? 'moving-badge' : ''}`}>
                <GemIcon color="#F472B6" stroke="#BE185D" size={22} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="maketen-transfer-label">↓ Move 2 pink gems to fill 10 ↓</div>

      {/* Step 2: 10 + 3 = 13 */}
      <div className={`maketen-step-box ${showFinalStep ? 'highlighted gold' : ''}`}>
        <div className="maketen-step-tag gold">Step 2: 10 + 3 = 13!</div>
        <div className="maketen-row">
          <div className="story-ten-frame complete">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`mt2-${i}`} className="story-tf-cell filled">
                {i < 8 ? (
                  <GemIcon color="#34D399" stroke="#047857" size={22} />
                ) : (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 + (i - 8) * 0.15 }}
                  >
                    <GemIcon color="#F472B6" stroke="#BE185D" size={22} />
                  </motion.div>
                )}
              </div>
            ))}
          </div>
          <span className="math-art-op sm">+</span>
          <div className="pink-group-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={`pk2-${i}`} className="story-tf-cell pink-cell">
                <GemIcon color="#F472B6" stroke="#BE185D" size={22} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Friendly Monster Diner Chef SVG */
export function MonsterChefSVG({ happy = false, size = 148 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 180 180" role="img" aria-label={happy ? 'Happy cookie monster chef' : 'Hungry cookie monster chef'}>
      {/* Chef hat */}
      <g transform="translate(0, 2)">
        <circle cx="70" cy="36" r="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <circle cx="90" cy="28" r="22" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <circle cx="110" cy="36" r="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <rect x="58" y="42" width="64" height="18" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
      </g>
      {/* Cute horns */}
      <path d="M52 68 Q40 48 58 56 Z" fill="#FFB703" stroke="#D97706" strokeWidth="2.5" />
      <path d="M128 68 Q140 48 122 56 Z" fill="#FFB703" stroke="#D97706" strokeWidth="2.5" />
      {/* Body */}
      <ellipse cx="90" cy="110" rx="54" ry="50" fill="#7C3AED" stroke="#5B21B6" strokeWidth="4" />
      <ellipse cx="90" cy="126" rx="34" ry="26" fill="#A78BFA" opacity="0.45" />
      {/* Eyes */}
      <circle cx="70" cy="94" r="15" fill="#FFFFFF" />
      <circle cx="110" cy="94" r="15" fill="#FFFFFF" />
      <circle cx="72" cy="95" r="7" fill="#1E1B4B" />
      <circle cx="108" cy="95" r="7" fill="#1E1B4B" />
      <circle cx="74" cy="92" r="2.5" fill="#FFFFFF" />
      <circle cx="110" cy="92" r="2.5" fill="#FFFFFF" />
      {/* Blush */}
      <ellipse cx="52" cy="112" rx="8" ry="5" fill="#F472B6" opacity="0.55" />
      <ellipse cx="128" cy="112" rx="8" ry="5" fill="#F472B6" opacity="0.55" />
      {/* Mouth */}
      {happy ? (
        <path d="M62 120 Q90 148 118 120 Q90 130 62 120 Z" fill="#2E1065" stroke="#1E1B4B" strokeWidth="3" />
      ) : (
        <ellipse cx="90" cy="124" rx="18" ry="11" fill="#2E1065" stroke="#1E1B4B" strokeWidth="3" />
      )}
      {happy && (
        <>
          <circle cx="90" cy="128" r="6" fill="#F472B6" />
          <path d="M68 122 L76 122 L72 129 Z" fill="#FFFFFF" />
          <path d="M104 122 L112 122 L108 129 Z" fill="#FFFFFF" />
        </>
      )}
      {/* Little arms */}
      <ellipse cx="34" cy="122" rx="12" ry="9" fill="#7C3AED" stroke="#5B21B6" strokeWidth="3" />
      <ellipse cx="146" cy="122" rx="12" ry="9" fill="#7C3AED" stroke="#5B21B6" strokeWidth="3" />
      {/* Cookie plate */}
      <ellipse cx="90" cy="162" rx="52" ry="10" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="3" />
      <circle cx="75" cy="158" r="7" fill="#D97706" />
      <circle cx="90" cy="156" r="7" fill="#F59E0B" />
      <circle cx="105" cy="158" r="7" fill="#D97706" />
      <circle cx="73" cy="157" r="1.4" fill="#451A03" />
      <circle cx="77" cy="160" r="1.4" fill="#451A03" />
      <circle cx="88" cy="155" r="1.4" fill="#451A03" />
      <circle cx="93" cy="158" r="1.4" fill="#451A03" />
      <circle cx="103" cy="157" r="1.4" fill="#451A03" />
      <circle cx="107" cy="160" r="1.4" fill="#451A03" />
    </svg>
  );
}

/* Mathematically exact visual hint rendered inside Practice when a child taps Show Hint */
export function HintVisualAid({ question }) {
  const { a, b, kind } = question;
  if (kind === 'missing') {
    const target = a + question.answer;
    const jumps = target - a;
    return (
      <div className="hint-visual-box">
        <div className="hint-visual-label">Count up from {a} to {target}:</div>
        <div className="hint-number-strip">
          {Array.from({ length: Math.min(jumps + 1, 12) }).map((_, i) => (
            <span key={i} className={`hint-strip-num ${i === 0 ? 'start' : i === jumps ? 'end' : ''}`}>
              {a + i}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'doubles' && a <= 20) {
    return (
      <div className="hint-visual-box">
        <div className="hint-visual-label">Two equal groups of {a}:</div>
        <div className="hint-doubles-row">
          <div className="hint-dot-box">
            <span className="hint-dot-count">{a}</span>
            <div className="hint-dots-wrap">
              {Array.from({ length: Math.min(a, 16) }).map((_, i) => <span key={i} className="hint-mini-dot blue" />)}
            </div>
          </div>
          <span className="hint-plus">+</span>
          <div className="hint-dot-box">
            <span className="hint-dot-count">{a}</span>
            <div className="hint-dots-wrap">
              {Array.from({ length: Math.min(a, 16) }).map((_, i) => <span key={i} className="hint-mini-dot gold" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tensA = Math.floor(a / 10);
  const onesA = a % 10;
  return (
    <div className="hint-visual-box">
      <div className="hint-visual-label">
        {a} ({tensA} {tensA === 1 ? 'ten' : 'tens'}, {onesA} {onesA === 1 ? 'one' : 'ones'}) + {b} {b === 1 ? 'one' : 'ones'}
      </div>
      <div className="hint-b10-row">
        <div className="hint-b10-group">
          <div className="hint-rods-wrap">
            {Array.from({ length: tensA }).map((_, i) => <span key={`rod-${i}`} className="hint-rod" title="10" />)}
          </div>
          <div className="hint-cubes-wrap">
            {Array.from({ length: onesA }).map((_, i) => <span key={`oa-${i}`} className="hint-cube blue" />)}
          </div>
        </div>
        <span className="hint-plus">+</span>
        <div className="hint-cubes-wrap">
          {Array.from({ length: b }).map((_, i) => <span key={`ob-${i}`} className="hint-cube pink" />)}
        </div>
      </div>
    </div>
  );
}
