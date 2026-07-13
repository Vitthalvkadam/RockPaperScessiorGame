let audioCtx = null;

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

export const playTone = (freq, type, duration, volume = 0.1, delay = 0) => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch (e) {
    console.warn('Audio play failed:', e);
  }
};

export const playHoverSound = (muted) => {
  if (muted) return;
  playTone(523.25, 'sine', 0.06, 0.03); // C5 blip
};

export const playSelectSound = (muted) => {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5 glide

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    console.warn('Select sound failed:', e);
  }
};

export const playWinSound = (muted) => {
  if (muted) return;
  const notes = [261.63, 329.63, 392.00, 523.25]; // C4 - E4 - G4 - C5 major chord
  notes.forEach((freq, idx) => {
    playTone(freq, 'sine', 0.2, 0.06, idx * 0.08);
  });
};

export const playLoseSound = (muted) => {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220.00, ctx.currentTime); // A3
    osc.frequency.linearRampToValueAtTime(110.00, ctx.currentTime + 0.35); // A2 sweep down

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) {
    console.warn('Lose sound failed:', e);
  }
};

export const playDrawSound = (muted) => {
  if (muted) return;
  playTone(293.66, 'triangle', 0.1, 0.06, 0);    // D4
  playTone(293.66, 'triangle', 0.1, 0.06, 0.12); // D4 double tap
};

export const playChampionshipWinSound = (muted) => {
  if (muted) return;
  const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 659.25, 783.99];
  const delays = [0, 0.1, 0.2, 0.3, 0.45, 0.55, 0.65, 0.8];
  notes.forEach((freq, idx) => {
    playTone(freq, 'sine', 0.4, 0.05, delays[idx]);
  });
};
