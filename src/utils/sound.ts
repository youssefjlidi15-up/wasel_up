let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(type: 'tick' | 'start' | 'rest' | 'finish' | 'check', enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const beep = (freq: number, offset: number, duration: number, gainPeak = 0.08) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + offset);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + duration + 0.02);
  };

  if (type === 'tick') beep(520, 0, 0.09, 0.05);
  if (type === 'check') beep(660, 0, 0.14, 0.06);
  if (type === 'start') {
    beep(440, 0, 0.14, 0.07);
    beep(660, 0.15, 0.22, 0.08);
  }
  if (type === 'rest') {
    beep(587, 0, 0.16, 0.07);
    beep(440, 0.17, 0.24, 0.06);
  }
  if (type === 'finish') {
    beep(523.25, 0, 0.18, 0.07);
    beep(659.25, 0.14, 0.18, 0.07);
    beep(783.99, 0.28, 0.38, 0.09);
  }
}
