// Zero-overlap, cancellation-safe audio manager for narration & feedback.
// Guarantees:
// 1. Only one audio clip plays at a time.
// 2. Starting a new clip or stopping (skip/home/unmount) immediately cancels any
//    pending promise resolution, queue, and onended/onerror callback via a monotonic session ID.
// 3. Missing .mp3 files fail silently without overlapping or breaking the UI.

let currentAudio = null;
let playbackSession = 0;
let audioQueue = [];
let globalMuted = false;
let activeIds = [];
let activeOnComplete = null;
const listeners = new Set();

function notifyListeners(playing) {
  listeners.forEach((cb) => {
    try {
      cb(playing);
    } catch {
      // ignore listener errors
    }
  });
}

export function subscribeAudioState(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function isAudioMuted() {
  return globalMuted;
}

export function stopVoice({ clearActive = true } = {}) {
  playbackSession += 1;
  audioQueue = [];

  if (currentAudio) {
    try {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.src = '';
    } catch {
      // ignore media teardown errors
    }
    currentAudio = null;
  }

  if (clearActive) {
    activeIds = [];
    activeOnComplete = null;
  }

  notifyListeners(false);
}

export function setAudioMuted(muted) {
  globalMuted = Boolean(muted);
  if (globalMuted) {
    // Pause & cancel active playback, keep activeIds so user can replay current screen if they unmute
    stopVoice({ clearActive: false });
  }
}

export function playVoice(audioIds, onComplete) {
  // Always cancel anything playing or queued first to prevent ANY overlap
  stopVoice({ clearActive: true });

  const ids = (Array.isArray(audioIds) ? audioIds : [audioIds]).filter(Boolean);
  if (ids.length === 0) {
    if (onComplete) onComplete();
    return;
  }

  activeIds = [...ids];
  activeOnComplete = onComplete || null;

  if (globalMuted) {
    if (onComplete) onComplete();
    return;
  }

  const session = ++playbackSession;
  audioQueue = [...ids];

  const playNext = () => {
    // Guard against stale callbacks after skip/stop/new playback
    if (session !== playbackSession || globalMuted) {
      return;
    }

    if (audioQueue.length === 0) {
      currentAudio = null;
      notifyListeners(false);
      const cb = activeOnComplete;
      activeOnComplete = null;
      if (cb) cb();
      return;
    }

    const id = audioQueue.shift();
    if (!id) {
      playNext();
      return;
    }

    const audio = new Audio(`/audio/${id}.mp3`);
    audio.preload = 'auto';
    currentAudio = audio;

    let handled = false;
    const advance = () => {
      if (handled || session !== playbackSession) return;
      handled = true;
      audio.onended = null;
      audio.onerror = null;
      if (currentAudio === audio) currentAudio = null;
      playNext();
    };

    audio.onended = advance;
    audio.onerror = advance;

    notifyListeners(true);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch(() => {
        // Autoplay blocked or file missing — advance cleanly only if still same session
        if (session === playbackSession && !globalMuted) {
          advance();
        }
      });
    }
  };

  playNext();
}

export function replayCurrentVoice() {
  if (globalMuted || activeIds.length === 0) return;
  playVoice(activeIds);
}
