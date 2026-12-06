// input.js — one job: mouse + keyboard input, cursor feedback, and walking.
// Clicking a hotspot walks Rani there first, then the action fires — the walk
// answers at once (a thought appears immediately) and never leaves you waiting.
import { INVENTORY, hotspotAt } from './scenes.js';
import { interact, useOn } from './puzzle.js';
import { raniThought } from './dialogue.js';

function canvasPos(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
}

function inventoryAt(s, px, py) {
  for (let i = 0; i < s.inventory.length; i++) {
    const sx = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
    const sy = INVENTORY.y + 16;
    if (px >= sx && px <= sx + INVENTORY.slot && py >= sy && py <= sy + 48) return s.inventory[i];
  }
  return null;
}

export function attachInput(canvas, s) {
  let pending = null; // { hotspot } waiting for Rani to arrive

  function arrive() {
    if (!pending) return;
    const h = pending; pending = null;
    if (s.selected) {
      const used = useOn(s, s.selected, h.id);
      if (used) s.selected = null;
    } else interact(s, h.id);
  }

  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = canvasPos(canvas, e);
    const hot = hotspotAt(s.scene, x, y);
    s.hover = hot;
    canvas.style.cursor = inventoryAt(s, x, y) ? 'pointer' : (hot ? 'pointer' : 'default');
  });

  canvas.addEventListener('click', (e) => {
    const { x, y } = canvasPos(canvas, e);
    s.clicks++;
    const item = inventoryAt(s, x, y);
    if (item) {
      s.selected = s.selected === item ? null : item;
      s.dialogue = raniThought(s.selected ? `Kupegang ${item === 'key' ? 'Kunci Kuningan' : item === 'wick' ? 'Sumbu Baru' : 'Kaleng Minyak'} — sekarang klik sesuatu untuk menggunakannya.` : 'Kulepas lagi.');
      return;
    }
    const hot = hotspotAt(s.scene, x, y);
    if (!hot) { s.selected = null; return; }
    // Answer at once: Rani walks, and a line shows immediately so nothing waits.
    s.rani.targetX = Math.min(Math.max(hot.walkX, 60), 1220);
    s.rani.facing = s.rani.targetX >= s.rani.x ? 1 : -1;
    s.rani.walking = true;
    pending = hot;
    if (!s.selected) s.dialogue = raniThought(`Menuju ${hot.label}…`);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { s.selected = null; s.dialogue = raniThought('…'); }
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const item = s.inventory[Number(e.key) - 1];
      if (item) s.selected = s.selected === item ? null : item;
    }
  });

  // The walk loop lives here: each frame Rani steps toward targetX, then arrives.
  return function tickWalk(dt) {
    const r = s.rani;
    const dx = r.targetX - r.x;
    if (Math.abs(dx) > 4) {
      r.x += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
      r.walking = true;
      r.bob = Math.sin(s.time * 14) * 2;
    } else {
      r.x = r.targetX;
      if (r.walking) { r.walking = false; r.bob = 0; arrive(); }
    }
  };
}
