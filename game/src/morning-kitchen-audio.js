// Rain on the Meridian window, tumbler clicks with weight, the desk bell,
// a padlock thunk and the keypad's green chirp — all WebAudio, no files.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, a.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + when + dur);
    o.connect(g).connect(a.destination); o.start(a.currentTime + when); o.stop(a.currentTime + when + dur);
  } catch (e) { /* audio is garnish, never a gate */ }
}
export function clickTumbler() { tone(1900, 0.05, 'square', 0.05); tone(320, 0.07, 'triangle', 0.1); }
export function dialTick() { tone(1250, 0.035, 'square', 0.04); }
export function keypadBeep() { tone(880, 0.09, 'sine', 0.1); }
export function deskBell() { tone(2093, 0.7, 'sine', 0.14); tone(3136, 0.4, 'sine', 0.05); }
export function unlockThunk() { tone(140, 0.22, 'triangle', 0.22); tone(1568, 0.35, 'sine', 0.1, 0.08); }
export function deniedBuzz() { tone(160, 0.28, 'sawtooth', 0.08); }
export function pickupPaper() { tone(520, 0.06, 'triangle', 0.06); tone(760, 0.06, 'triangle', 0.05, 0.05); }
export function loopBell() { deskBell(); tone(1046, 0.9, 'sine', 0.1, 0.35); }
export function startRain() {
  try {
    const a = ac(), len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 2.4; }
    const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g = a.createGain(); g.gain.value = 0.05;
    src.connect(f).connect(g).connect(a.destination); src.start();
  } catch (e) { /* silent rain */ }
}
