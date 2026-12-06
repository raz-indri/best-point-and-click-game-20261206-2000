// audio.js — one job: tiny synthesized sounds (WebAudio, no files, no network).
// A soft click on every interaction, a warm chime when the beacon lights.
let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip(freq, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g); g.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}

export function clickSound() { blip(660, 0.08, 'sine', 0.05); }
export function pickupSound() { blip(880, 0.12, 'sine', 0.06); setTimeout(() => blip(1320, 0.14, 'sine', 0.05), 90); }
export function beaconSound() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.4, 'triangle', 0.07), i * 130));
}

export function armSounds() {
  window.addEventListener('pointerdown', () => { ensure(); clickSound(); }, { once: false });
}
