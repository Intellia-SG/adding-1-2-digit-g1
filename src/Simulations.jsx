import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function SimMakeTen({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [answered, setAnswered] = useState(false);
  const rounds = [{a: 8, b: 5, target: 2}, {a: 9, b: 4, target: 1}];
  const {a, b, target} = rounds[round];

  useEffect(() => { playVoice(`sim_st1_r${round + 1}`); }, [round]);

  const handleBlockClick = () => {
    if (answered) return;
    if (placed < target) {
      setPlaced(p => p + 1);
      if (placed + 1 === target) {
        setAnswered(true);
        playVoice("correct");
        setTimeout(() => {
           if (round < 1) { setRound(1); setPlaced(0); setAnswered(false); }
           else { onComplete(); }
        }, 2500);
      }
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>🧱 Make a Ten Blocks</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        Tap the red blocks to move them and make a perfect 10! ({a} + {b})
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 50px)', gap: '8px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '2px solid #3B82F6' }}>
            {Array.from({length: 10}).map((_, i) => (
               <div key={`box1-${i}`} style={{ width: '50px', height: '50px', background: i < a + placed ? (i >= a ? '#EF476F' : '#3B82F6') : 'rgba(255,255,255,0.05)', borderRadius: '8px', transition: 'all 0.3s' }} />
            ))}
         </div>
         <span style={{ fontSize: '3rem', fontWeight: 'bold' }}>+</span>
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 50px)', gap: '8px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '2px solid #EF476F' }}>
            {Array.from({length: b}).map((_, i) => (
               <div key={`box2-${i}`} onClick={i >= b - placed ? undefined : handleBlockClick} style={{ width: '50px', height: '50px', background: i >= b - placed ? 'transparent' : '#EF476F', borderRadius: '8px', cursor: i >= b - placed || answered ? 'default' : 'pointer', border: i >= b - placed ? '2px dashed rgba(239,71,111,0.3)' : 'none', transition: 'all 0.3s' }} />
            ))}
         </div>
      </div>
      {answered && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 30, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>10 + {b - target} = {a+b}! 🎉</motion.div>}
    </div>
  );
}

export function SimNumberLine({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [jumped, setJumped] = useState(false);
  const rounds = [{start: 12, jump: 5, target: 17}, {start: 24, jump: 4, target: 28}];
  const {start, jump, target} = rounds[round];

  useEffect(() => { playVoice(`sim_st2_r${round + 1}`); }, [round]);

  const handleLineClick = (val) => {
    if (jumped) return;
    if (val === target) {
      setJumped(true);
      playVoice("correct");
      setTimeout(() => {
        if (round < 1) { setRound(1); setJumped(false); }
        else onComplete();
      }, 2500);
    } else {
      playVoice("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>🐸 Number Line Jumps</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        Start at {start}, jump forward {jump}! Tap the number where the frog lands.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '5px', marginTop: '60px', position: 'relative' }}>
         <motion.div animate={{ x: jumped ? jump * 65 : 0, y: jumped ? [0, -50, 0] : 0 }} transition={{ duration: 0.5 }} style={{ position: 'absolute', left: '15px', top: '-40px', fontSize: '2.5rem', zIndex: 10 }}>🐸</motion.div>
         {Array.from({length: 10}).map((_, i) => {
           const val = start + i;
           return (
             <div key={val} onClick={() => handleLineClick(val)} style={{ width: '60px', height: '60px', background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.3)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', cursor: 'pointer' }}>
               {val}
             </div>
           );
         })}
      </div>
      {jumped && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 40, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>Landed on {target}! 🎊</motion.div>}
    </div>
  );
}

export function SimDoubles({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [mirrored, setMirrored] = useState(false);
  const rounds = [{val: 6, emoji: '🍎'}, {val: 8, emoji: '🍩'}];
  const {val, emoji} = rounds[round];

  useEffect(() => { playVoice(`sim_st3_r${round + 1}`); }, [round]);

  const handleMirror = () => {
    if (mirrored) return;
    setMirrored(true);
    playVoice("correct");
    setTimeout(() => {
      if (round < 1) { setRound(1); setMirrored(false); }
      else onComplete();
    }, 2500);
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>🪞 Doubles Mirror</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        Tap the mirror to double the {val} {emoji}!
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '40px' }}>
         <div style={{ display: 'flex', flexWrap: 'wrap', width: '150px', gap: '10px', justifyContent: 'center', fontSize: '2rem' }}>
            {Array.from({length: val}).map((_, i) => <span key={`l-${i}`}>{emoji}</span>)}
         </div>
         <div onClick={handleMirror} style={{ width: '20px', height: '200px', background: 'linear-gradient(to right, #00f2fe, #4facfe)', borderRadius: '10px', cursor: 'pointer', boxShadow: '0 0 20px #00f2fe' }} />
         <div style={{ display: 'flex', flexWrap: 'wrap', width: '150px', gap: '10px', justifyContent: 'center', fontSize: '2rem' }}>
            {mirrored ? Array.from({length: val}).map((_, i) => <motion.span initial={{opacity:0, scale:0}} animate={{opacity:1, scale:1}} transition={{delay: i*0.1}} key={`r-${i}`}>{emoji}</motion.span>) : <span style={{color:'rgba(255,255,255,0.2)'}}>?</span>}
         </div>
      </div>
      {mirrored && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 40, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>{val} + {val} = {val*2}! ✨</motion.div>}
    </div>
  );
}

export function SimBalanceScale({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const rounds = [{left: 14, right1: 10, target: 4, opts: [2, 4, 6]}, {left: 25, right1: 20, target: 5, opts: [3, 5, 8]}];
  const {left, right1, target, opts} = rounds[round];

  useEffect(() => { playVoice(`sim_st4_r${round + 1}`); }, [round]);

  const handleSelect = (val) => {
    if (selected !== null) return;
    if (val === target) {
      setSelected(val);
      playVoice("correct");
      setTimeout(() => {
        if (round < 1) { setRound(1); setSelected(null); }
        else onComplete();
      }, 2500);
    } else {
      playVoice("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>⚖️ Balance Scale</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        Make both sides equal! {right1} + ? = {left}
      </p>
      <div style={{ position: 'relative', width: '300px', height: '200px', margin: '0 auto' }}>
         <motion.div animate={{ rotate: selected === target ? 0 : -10 }} style={{ position: 'absolute', top: '50px', left: 0, right: 0, height: '10px', background: '#fff', transformOrigin: 'center' }}>
            <div style={{ position: 'absolute', left: '-20px', top: '-40px', width: '60px', height: '60px', background: '#EF476F', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>{left}</div>
            <div style={{ position: 'absolute', right: '-20px', top: '-40px', width: '60px', height: '60px', background: '#3B82F6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>{right1} + {selected || '?'}</div>
         </motion.div>
         <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '0', height: '0', borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderBottom: '50px solid #FFB703' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
         {opts.map(o => (
           <button key={o} onClick={() => handleSelect(o)} style={{ padding: '15px 30px', fontSize: '1.5rem', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.3)', color: '#fff', cursor: 'pointer', fontWeight: 'bold' }}>{o}</button>
         ))}
      </div>
      {selected === target && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 20, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>Perfect Balance! ⚖️</motion.div>}
    </div>
  );
}

export function SimHiddenAddend({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [opened, setOpened] = useState(false);
  const rounds = [{total: 20, visible: 15, hidden: 5}, {total: 35, visible: 30, hidden: 5}];
  const {total, visible, hidden} = rounds[round];

  useEffect(() => { playVoice(`sim_st5_r${round + 1}`); }, [round]);

  const handleOpen = () => {
    if (opened) return;
    setOpened(true);
    playVoice("correct");
    setTimeout(() => {
      if (round < 1) { setRound(1); setOpened(false); }
      else onComplete();
    }, 2500);
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>📦 Hidden Addend</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        There are {total} gems in total. You can see {visible}. Tap the chest to reveal the rest!
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '30px', fontSize: '3rem', fontWeight: 'bold' }}>
         <div style={{ background: '#3B82F6', padding: '20px', borderRadius: '16px' }}>{visible}</div>
         <span>+</span>
         <div onClick={handleOpen} style={{ background: opened ? '#EF476F' : 'rgba(255,255,255,0.1)', border: '4px dashed rgba(255,255,255,0.3)', padding: '20px', borderRadius: '16px', cursor: 'pointer', width: '120px' }}>
           {opened ? hidden : '📦'}
         </div>
         <span>= {total}</span>
      </div>
      {opened && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 40, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>Found the missing {hidden}! 💎</motion.div>}
    </div>
  );
}

export function SimMonsterDiner({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [fed, setFed] = useState(false);
  const rounds = [{a: 42, target: 50, opts: [8, 12, 6]}, {a: 63, target: 70, opts: [7, 5, 9]}];
  const {a, target, opts} = rounds[round];

  useEffect(() => { playVoice(`sim_st6_r${round + 1}`); }, [round]);

  const handleFeed = (val) => {
    if (fed) return;
    if (a + val === target) {
      setFed(true);
      playVoice("correct");
      setTimeout(() => {
        if (round < 1) { setRound(1); setFed(false); }
        else onComplete();
      }, 2500);
    } else {
      playVoice("wrong");
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>👾 Monster Diner</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        The monster has eaten {a} cookies but wants exactly {target}! Feed it the right amount!
      </p>
      <div style={{ fontSize: '6rem', margin: '20px 0' }}>{fed ? '😋' : '👾'}</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
         {opts.map(o => (
           <button key={o} onClick={() => handleFeed(o)} style={{ padding: '20px', fontSize: '2rem', borderRadius: '50%', background: '#FFB703', border: 'none', color: '#100b2a', cursor: 'pointer', fontWeight: 'bold', width: '80px', height: '80px' }}>{o}</button>
         ))}
      </div>
      {fed && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 20, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>Yummy! 🍪</motion.div>}
    </div>
  );
}

export function SimSplitting({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [tensAdded, setTensAdded] = useState(0);
  const [onesAdded, setOnesAdded] = useState(0);
  const [done, setDone] = useState(false);
  const rounds = [{val: 35, tens: 3, ones: 5}, {val: 52, tens: 5, ones: 2}];
  const {val, tens, ones} = rounds[round];

  useEffect(() => { playVoice(`sim_st7_r${round + 1}`); }, [round]);

  const handleAddTen = () => {
    if (done) return;
    const newTens = tensAdded + 1;
    setTensAdded(newTens);
    checkComplete(newTens, onesAdded);
  };

  const handleAddOne = () => {
    if (done) return;
    const newOnes = onesAdded + 1;
    setOnesAdded(newOnes);
    checkComplete(tensAdded, newOnes);
  };
  
  const checkComplete = (t, o) => {
    if (t === tens && o === ones) {
       setDone(true);
       playVoice("correct");
       setTimeout(() => {
          if (round < 1) { setRound(1); setTensAdded(0); setOnesAdded(0); setDone(false); }
          else onComplete();
       }, 3000);
    } else if (t > tens || o > ones) {
       playVoice("wrong");
       // reset
       setTimeout(() => { setTensAdded(0); setOnesAdded(0); }, 500);
    }
  }

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>🏢 Base Ten Blocks</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 30, fontSize: '1.2rem' }}>
        Make the number <span style={{ color: '#06D6A0', fontWeight: 'bold' }}>{val}</span> by adding Tens and Ones!
      </p>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginBottom: '40px' }}>
         <button onClick={handleAddTen} style={{ background: '#3B82F6', padding: '15px 30px', borderRadius: '12px', color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
           <div style={{ width: '15px', height: '60px', background: 'rgba(255,255,255,0.4)', borderRadius: '4px' }} />
           +10
         </button>
         <button onClick={handleAddOne} style={{ background: '#EF476F', padding: '15px 30px', borderRadius: '12px', color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
           <div style={{ width: '20px', height: '20px', background: 'rgba(255,255,255,0.4)', borderRadius: '4px' }} />
           +1
         </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', minHeight: '150px' }}>
         <div style={{ display: 'flex', gap: '5px' }}>
           {Array.from({length: tensAdded}).map((_, i) => (
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} key={`t-${i}`} style={{ width: '20px', height: '120px', background: '#3B82F6', borderRadius: '6px', border: '2px solid rgba(255,255,255,0.3)' }} />
           ))}
         </div>
         <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', width: '100px', alignContent: 'flex-start' }}>
           {Array.from({length: onesAdded}).map((_, i) => (
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} key={`o-${i}`} style={{ width: '25px', height: '25px', background: '#EF476F', borderRadius: '6px', border: '2px solid rgba(255,255,255,0.3)' }} />
           ))}
         </div>
      </div>
      
      <div style={{ marginTop: '20px', fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>
         Current: {tensAdded * 10 + onesAdded}
      </div>

      {done && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 20, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black' }}>Perfectly built {val}! 🏢</motion.div>}
    </div>
  );
}

export function SimMagicalChest({ onComplete, playVoice }) {
  const [round, setRound] = useState(0);
  const [moved, setMoved] = useState(0);
  const [done, setDone] = useState(false);
  const rounds = [{a: 8, b: 6, total: 14}, {a: 9, b: 5, total: 14}];
  const {a, b, total} = rounds[round];

  const neededToTen = 10 - a;

  useEffect(() => { playVoice(`sim_st8_r${round + 1}`); }, [round]);

  const handleTapToMove = () => {
    if (done) return;
    if (moved < neededToTen) {
       setMoved(m => m + 1);
       if (moved + 1 === neededToTen) {
          setDone(true);
          playVoice("correct");
          setTimeout(() => {
             if (round < 1) { setRound(1); setMoved(0); setDone(false); }
             else onComplete();
          }, 3500);
       }
    }
  };

  return (
    <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>🔟 Ten Frames</h2>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 20, fontSize: '1.2rem' }}>
        Fill the ten frame to Make a Ten! ({a} + {b})
      </p>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', alignItems: 'center' }}>
         {/* Frame 1 */}
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 50px)', gridTemplateRows: 'repeat(2, 50px)', gap: '4px', background: 'rgba(255,255,255,0.1)', padding: '10px', borderRadius: '12px' }}>
            {Array.from({length: 10}).map((_, i) => (
               <div key={`f1-${i}`} onClick={i >= a && i < a + neededToTen ? handleTapToMove : undefined} style={{ border: '2px solid rgba(255,255,255,0.2)', borderRadius: '50%', background: i < a + moved ? '#3B82F6' : (i < a + neededToTen ? 'rgba(59,130,246,0.1)' : 'transparent'), cursor: i >= a && i < a + neededToTen ? 'pointer' : 'default', transition: 'background 0.3s' }} />
            ))}
         </div>
         
         <span style={{ fontSize: '3rem', fontWeight: 'bold' }}>+</span>
         
         {/* Frame 2 */}
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 50px)', gridTemplateRows: 'repeat(2, 50px)', gap: '4px', background: 'rgba(255,255,255,0.1)', padding: '10px', borderRadius: '12px' }}>
            {Array.from({length: 10}).map((_, i) => (
               <div key={`f2-${i}`} style={{ border: '2px solid rgba(255,255,255,0.2)', borderRadius: '50%', background: i >= moved && i < b ? '#EF476F' : 'transparent', transition: 'background 0.3s' }} />
            ))}
         </div>
      </div>
      
      <div style={{ marginTop: '20px', fontSize: '1.2rem', color: '#FFB703' }}>Tap the empty slots in the first frame to move dots!</div>

      {done && (
         <motion.div initial={{scale:0}} animate={{scale:1}} style={{ marginTop: 20, fontSize: '2rem', color: '#06D6A0', fontWeight: 'black', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span>10 + {b - neededToTen} = {total}! 🌟</span>
            <span style={{ fontSize: '1.2rem', color: '#fff', marginTop: '5px' }}>Making a ten makes adding easy!</span>
         </motion.div>
      )}
    </div>
  );
}
