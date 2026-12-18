// ARUNIKA sound: soft gamelan-like plucks from WebAudio oscillators.
// No audio files; everything is synthesized and mutable with M.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

function pluck(step, when = 0, gainValue = 0.12, base = 392) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const freq = base * Math.pow(2, SCALE[step % SCALE.length] / 12);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.6);
  // A faint metallic overtone, like a small gong key.
  const over = ac.createOscillator();
  const overGain = ac.createGain();
  over.type = "sine";
  over.frequency.value = freq * 2.76;
  overGain.gain.setValueAtTime(gainValue * 0.35, t);
  overGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  over.connect(overGain).connect(ac.destination);
  over.start(t);
  over.stop(t + 0.35);
}

export function soundCard(suit) {
  pluck(suit + 2, 0, 0.1);
}

export function soundWinTrick(streak) {
  pluck(4 + Math.min(streak, 3), 0, 0.13);
  pluck(6 + Math.min(streak, 2), 0.09, 0.11);
}

export function soundLoseTrick() {
  pluck(1, 0, 0.1, 294);
  pluck(0, 0.12, 0.09, 294);
}

export function soundButton() {
  pluck(5, 0, 0.06);
}

export function soundVictory() {
  [0, 2, 4, 5, 7, 9].forEach((step, i) => pluck(step, i * 0.13, 0.13, 440));
}

export function soundDefeat() {
  [4, 2, 1, 0].forEach((step, i) => pluck(step, i * 0.18, 0.11, 330));
}

export function soundUnlock() {
  pluck(7, 0, 0.1, 523);
  pluck(9, 0.1, 0.1, 523);
}
