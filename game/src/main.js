// main.js — one job: boot the game (canvas, loop, input, sound, screenshot mode).
import { freshState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { armSounds, beaconSound } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const state = freshState();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  state.time = 3; // let the fire settle into a mid-flicker frame
}
if (params.get('seed')) {
  // Deterministic-looking frame for screenshots: fixed time, no walk in progress.
  state.rani.walking = false;
  state.rani.bob = 0;
}

const tickWalk = attachInput(canvas, state);
armSounds();

let last = performance.now();
let litPlayed = false;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.time += dt;
  tickWalk(dt);
  if (state.flags.beaconLit && !litPlayed) { litPlayed = true; beaconSound(); }
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
