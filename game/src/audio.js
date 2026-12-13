// audio.js — tiny WebAudio synth: card snaps, hits, coins, the bell.
// No audio files; every sound is an oscillator or filtered noise burst.
// The context starts on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card: () => { noise(0.09, 0.07, 2400); tone(620, 0.08, 'triangle', 0.05, 880); },
  attack: () => { noise(0.14, 0.14, 700); tone(190, 0.16, 'sawtooth', 0.07, 70); },
  block: () => { tone(240, 0.14, 'triangle', 0.1, 180); noise(0.08, 0.05, 1600); },
  hurt: () => tone(150, 0.22, 'sawtooth', 0.09, 80),
  poison: () => tone(420, 0.2, 'sine', 0.07, 190),
  power: () => { tone(392, 0.16, 'triangle', 0.09); tone(587, 0.22, 'triangle', 0.09, null, 0.09); },
  coin: () => { tone(1180, 0.09, 'square', 0.045); tone(1560, 0.14, 'square', 0.045, null, 0.07); },
  heal: () => { tone(523, 0.18, 'sine', 0.08); tone(784, 0.26, 'sine', 0.08, null, 0.1); },
  turn: () => tone(330, 0.12, 'triangle', 0.07, 440),
  death: () => { noise(0.4, 0.12, 400); tone(110, 0.5, 'sawtooth', 0.08, 45); },
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.13)),
  bell: () => { tone(196, 1.6, 'sine', 0.16); tone(294, 1.2, 'sine', 0.07); tone(392, 0.9, 'sine', 0.05); },
  click: () => tone(700, 0.05, 'triangle', 0.04),
};
