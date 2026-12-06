// render.js — one job: paint everything on the canvas (both rooms, characters,
// hotspots, dialogue, inventory). All art is drawn with canvas shapes — no images.
import { DIALOGUE, INVENTORY, hotspotsFor } from './scenes.js';
import { ITEM_NAMES } from './dialogue.js';
import { SCENES } from './state.js';

const W = 1280, H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxW, size, color, lineH) {
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, cy); line = word; cy += lineH; }
    else line = test;
  }
  ctx.fillText(line, x, cy);
}

// ---- characters: readable by silhouette (Rani: red scarf + teal coat; Bara: grey beard + shawl)
function drawRani(ctx, x, y, facing, bob, walking) {
  const legSwing = walking ? Math.sin(bob * 10) * 7 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.strokeStyle = '#2b1d16'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 - legSwing, 0); ctx.moveTo(5, -52); ctx.lineTo(5 + legSwing, 0); ctx.stroke();
  ctx.fillStyle = '#2e6f6a'; rr(ctx, -13, -96, 26, 48, 9); ctx.fill();           // teal coat
  ctx.fillStyle = '#c23b2e'; rr(ctx, -14, -100, 28, 12, 6); ctx.fill();          // red scarf
  ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(0, -112, 13, 0, 7); ctx.fill(); // face
  ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.arc(0, -116, 13, Math.PI, 0); ctx.fill(); // hair
  ctx.fillStyle = '#2b1d16'; ctx.beginPath(); ctx.arc(7, -113, 1.8, 0, 7); ctx.fill(); // eye
  ctx.strokeStyle = '#f2c89b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(10, -88); ctx.lineTo(20, -72); ctx.stroke();       // pointing arm
  ctx.restore();
}

function drawBara(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#5a3d28'; rr(ctx, -52, -58, 104, 62, 10); ctx.fill();         // armchair
  ctx.fillStyle = '#7a5a38'; rr(ctx, -46, -118, 92, 66, 12); ctx.fill();
  ctx.fillStyle = '#e8dcc3'; ctx.beginPath(); ctx.arc(0, -128, 15, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#d8d8d8'; ctx.beginPath(); ctx.arc(0, -116, 12, 0, Math.PI); ctx.fill(); // beard
  ctx.fillStyle = '#4a6741'; rr(ctx, -20, -108, 40, 56, 10); ctx.fill();         // green shawl
  ctx.fillStyle = '#2b1d16'; ctx.beginPath(); ctx.arc(-5, -130, 2, 0, 7); ctx.arc(6, -130, 2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawFire(ctx, x, y, t) {
  const flick = Math.sin(t * 7) * 3 + Math.sin(t * 13) * 2;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 90);
  glow.addColorStop(0, 'rgba(255,170,60,0.55)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.fill();
  ctx.fillStyle = '#e86a1e';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 14);
  ctx.quadraticCurveTo(x - 26, y - 18 - flick, x, y - 34 - flick);
  ctx.quadraticCurveTo(x + 26, y - 18 + flick, x + 22, y + 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 14);
  ctx.quadraticCurveTo(x - 13, y - 8 - flick, x, y - 20 - flick);
  ctx.quadraticCurveTo(x + 13, y - 8 + flick, x + 12, y + 14);
  ctx.closePath(); ctx.fill();
}

function drawSeaAndLighthouse(ctx, cx, cy, r, t, lit) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, lit ? '#2c4a6e' : '#1b2340'); sky.addColorStop(1, '#0e1428');
  ctx.fillStyle = sky; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#f5e9c8';
  for (let i = 0; i < 14; i++) { const sx = cx - r + ((i * 67) % (r * 2)); const sy = cy - r + ((i * 29) % 60); ctx.fillRect(sx, sy, 2, 2); }
  ctx.fillStyle = '#f8ead0'; ctx.beginPath(); ctx.arc(cx + r * 0.55, cy - r * 0.55, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#16233f';
  ctx.beginPath(); ctx.moveTo(cx - r, cy + r * 0.45);
  for (let i = 0; i <= 8; i++) ctx.lineTo(cx - r + i * (r / 4), cy + r * 0.45 + Math.sin(i * 1.3 + t) * 5);
  ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r); ctx.closePath(); ctx.fill();
  // the lighthouse itself, dark rock + tower, its lamp glowing when lit
  ctx.fillStyle = '#0a0f1e'; ctx.beginPath(); ctx.moveTo(cx - r * 0.42, cy + r * 0.5); ctx.lineTo(cx - r * 0.3, cy + r * 0.1); ctx.lineTo(cx - r * 0.1, cy + r * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8cfc0'; ctx.fillRect(cx - r * 0.32, cy - r * 0.42, 14, r * 0.55);
  ctx.fillStyle = '#8c2f26'; ctx.fillRect(cx - r * 0.32, cy - r * 0.18, 14, 12);
  ctx.fillStyle = '#2b2b2b'; ctx.fillRect(cx - r * 0.34, cy - r * 0.52, 18, 12);
  if (lit) {
    const beam = ctx.createLinearGradient(cx, cy - r * 0.45, cx + r, cy - r * 0.45);
    beam.addColorStop(0, 'rgba(255,240,170,0.85)'); beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.48); ctx.lineTo(cx + r, cy - r * 0.72); ctx.lineTo(cx + r, cy - r * 0.24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.47, 7, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.47, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6b3f'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#5a4023'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
}

// ---- the two rooms
function drawCottage(ctx, s) {
  const t = s.time, f = s.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#3d2f26'); wall.addColorStop(1, '#2a211a');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = '#241b14'; ctx.fillRect(0, 540, W, 20);
  ctx.fillStyle = '#4a3524';
  for (let i = 0; i < 9; i++) ctx.fillRect(0, 560 + i * 18, W, 2);
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(0, 556, W, 164);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 2 ? '#5d3f27' : '#6b4a2f'; ctx.fillRect(i * 96, 560, 90, 160); }

  // coat hook + old coat (hotspot)
  ctx.strokeStyle = '#1c130c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(110, 190); ctx.lineTo(110, 240); ctx.stroke();
  ctx.fillStyle = '#5c4a35'; rr(ctx, 62, 215, 96, 160, 14); ctx.fill();
  ctx.fillStyle = '#7a6248'; rr(ctx, 78, 215, 64, 150, 12); ctx.fill();
  if (!f.keyFound) { ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(140, 330, 5, 0, 7); ctx.fill(); }

  // bookshelf with logbooks
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(215, 150, 125, 215);
  const bookCols = ['#8c2f26', '#2f5d3a', '#2f4a6e', '#b98a2f', '#6e3a5c'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
    ctx.fillStyle = bookCols[(row * 5 + i) % 5];
    ctx.fillRect(222 + i * 24, 162 + row * 62, 18, 48);
  }

  // fireplace + fire
  ctx.fillStyle = '#6e6a63'; rr(ctx, 420, 300, 180, 225, 8); ctx.fill();
  ctx.fillStyle = '#3a3230'; rr(ctx, 455, 380, 110, 100, 6); ctx.fill();
  drawFire(ctx, 510, 470, t);
  ctx.fillStyle = '#8a6b3f'; ctx.fillRect(405, 288, 210, 16);
  ctx.fillStyle = '#d8cfc0'; ctx.fillRect(470, 250, 70, 36); // old photo frame
  ctx.fillStyle = '#2c4a6e'; ctx.fillRect(476, 256, 58, 24);

  // Pak Bara in his armchair
  drawBara(ctx, 695, 540, t);

  // round window: the focal point — the dark lighthouse
  drawSeaAndLighthouse(ctx, 925, 205, 92, t, f.beaconLit);

  // desk + drawer (hotspot)
  ctx.fillStyle = '#4a3524'; ctx.fillRect(1000, 380, 190, 16);
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(1010, 396, 12, 130); ctx.fillRect(1168, 396, 12, 130);
  ctx.fillStyle = f.drawerOpen ? '#6b4a2f' : '#5d3f27';
  rr(ctx, 1030, 400, 130, 90, 6); ctx.fill();
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(1095, 445, 6, 0, 7); ctx.fill();
  if (f.drawerOpen) { ctx.fillStyle = '#e8dcc3'; ctx.fillRect(1045, 415, 100, 10); ctx.fillStyle = '#2f4a6e'; ctx.fillRect(1045, 430, 100, 34); }
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(1030, 360, 14, 0, 7); ctx.fill(); // brass lamp
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(1024, 372, 12, 10);

  // under-stair cupboard + stairs
  ctx.fillStyle = '#4a3524'; rr(ctx, 1150, 400, 108, 140, 6); ctx.fill();
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(1240, 470, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4f30';
  for (let i = 0; i < 5; i++) ctx.fillRect(1180 + i * 2, 120 + i * 44, 90 - i * 8, 12);
  ctx.fillStyle = '#c9a227'; ctx.fillRect(1180, 108, 90, 6); // handrail glint so the stairs read

  // title plaque
  ctx.fillStyle = 'rgba(12,10,8,0.55)'; rr(ctx, 380, 14, 520, 44, 10); ctx.fill();
  text(ctx, 'PONDOK PENJAGA — MERCUSUAR TANJUNG SENJA', 640, 37, 20, '#f2e3c2', 'center');

  drawRani(ctx, s.rani.x, s.rani.y + s.rani.bob, s.rani.facing, s.rani.bob, s.rani.walking);
}

function drawBeaconRoom(ctx, s) {
  const t = s.time, f = s.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#232c44'); wall.addColorStop(1, '#141a2c');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = '#2c3550'; ctx.fillRect(0, 540, W, 180);
  // panoramic sea windows
  for (let i = 0; i < 3; i++) {
    const wx = 150 + i * 340;
    ctx.fillStyle = '#0e1428'; rr(ctx, wx, 60, 300, 180, 8); ctx.fill();
    ctx.fillStyle = '#16233f'; ctx.fillRect(wx, 190, 300, 50);
    ctx.fillStyle = '#f8ead0'; ctx.beginPath(); ctx.arc(wx + 240, 100, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#2c4a6e';
    ctx.beginPath(); ctx.moveTo(wx, 210);
    for (let k = 0; k <= 6; k++) ctx.lineTo(wx + k * 50, 210 + Math.sin(k + t) * 4);
    ctx.lineTo(wx + 300, 240); ctx.lineTo(wx, 240); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(12,10,8,0.55)'; rr(ctx, 380, 14, 520, 44, 10); ctx.fill();
  text(ctx, 'RUANG LAMPU — PUNCAK MENARA', 640, 37, 20, '#f2e3c2', 'center');

  // the great lamp
  const lx = 640, ly = 300;
  if (f.beaconLit) {
    const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 320);
    glow.addColorStop(0, 'rgba(255,240,170,0.5)'); glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 320, 0, 7); ctx.fill();
    const beam = ctx.createLinearGradient(lx, ly, W, ly);
    beam.addColorStop(0, 'rgba(255,240,170,0.75)'); beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(lx, ly - 40); ctx.lineTo(W, ly - 110); ctx.lineTo(W, ly + 30); ctx.lineTo(lx, ly + 40); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(lx - 90, 420, 180, 18);
  ctx.fillStyle = '#2b2b2b'; ctx.fillRect(lx - 60, 438, 120, 60);
  ctx.fillStyle = f.lampOiled ? '#7a5a20' : '#4a4a4a'; rr(ctx, lx - 70, 240, 140, 180, 40); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6; rr(ctx, lx - 70, 240, 140, 180, 40); ctx.stroke();
  ctx.fillStyle = f.beaconLit ? '#fff3b0' : (f.wickFitted ? '#d8c88a' : '#5a5348');
  ctx.beginPath(); ctx.arc(lx, ly + 30, 34, 0, 7); ctx.fill();
  if (f.beaconLit) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx, ly + 30, 16, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#c9a227'; ctx.fillRect(lx - 90, 222, 180, 14);

  // crank + hatch
  ctx.strokeStyle = '#8a6b3f'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(945, 480, 34, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(945, 480); ctx.lineTo(945 + 44, 450); ctx.stroke();
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(945, 480, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2a1c'; rr(ctx, 60, 430, 120, 110, 8); ctx.fill();
  ctx.fillStyle = '#c9a227'; ctx.beginPath(); ctx.arc(120, 480, 6, 0, 7); ctx.fill();

  drawRani(ctx, s.rani.x, s.rani.y + s.rani.bob, s.rani.facing, s.rani.bob, s.rani.walking);
  if (f.beaconLit) {
    ctx.fillStyle = 'rgba(12,10,8,0.6)'; rr(ctx, 340, 500, 600, 40, 10); ctx.fill();
    text(ctx, 'CAHAYA TANJUNG SENJA MENYALA LAGI', 640, 521, 22, '#ffe9a8', 'center');
  }
}

// ---- inventory icons (drawn, no image files)
function drawItemIcon(ctx, id, x, y, size) {
  ctx.save(); ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-8, -8, 9, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(22, 8); ctx.moveTo(18, 18); ctx.lineTo(26, 12); ctx.stroke();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#e8dcc3'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, 14); ctx.quadraticCurveTo(0, -18, 12, 14); ctx.stroke();
    ctx.fillStyle = '#8c2f26'; ctx.fillRect(-14, 12, 28, 8);
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#7a7a7a'; rr(ctx, -14, -6, 30, 26, 5); ctx.fill();
    ctx.fillStyle = '#5a5a5a'; ctx.fillRect(-14, -14, 18, 10);
    ctx.strokeStyle = '#5a5a5a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(26, -14); ctx.stroke();
    ctx.fillStyle = '#c9a227'; ctx.fillRect(-6, 2, 14, 6);
  }
  ctx.restore();
}

export function render(ctx, s) {
  ctx.clearRect(0, 0, W, H);
  if (s.scene === SCENES.COTTAGE) drawCottage(ctx, s);
  else drawBeaconRoom(ctx, s);

  // hotspot hover: glow + label (the cursor that answers back)
  if (s.hover) {
    const h = s.hover;
    ctx.strokeStyle = 'rgba(255,220,120,0.9)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]); rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 12); ctx.stroke();
    ctx.setLineDash([]);
    const label = s.selected ? `Pakai ${ITEM_NAMES[s.selected]} pada ${h.label}` : h.label;
    ctx.font = '600 17px Georgia, serif';
    const tw = ctx.measureText(label).width + 20;
    const lx = Math.min(Math.max(h.x + h.w / 2 - tw / 2, 8), W - tw - 8);
    const ly = Math.max(h.y - 34, 8);
    ctx.fillStyle = 'rgba(12,10,8,0.85)'; rr(ctx, lx, ly, tw, 28, 8); ctx.fill();
    text(ctx, label, lx + tw / 2, ly + 15, 17, '#ffe9a8', 'center');
  }

  // dialogue box
  ctx.fillStyle = 'rgba(12,10,8,0.82)'; rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12); ctx.fill();
  ctx.strokeStyle = '#8a6b3f'; ctx.lineWidth = 2; rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12); ctx.stroke();
  text(ctx, s.dialogue.speaker + ':', DIALOGUE.x + 18, DIALOGUE.y + 16, 16, '#c9a227');
  wrapText(ctx, s.dialogue.text, DIALOGUE.x + 18, DIALOGUE.y + 40, DIALOGUE.w - 36, 17, '#f2e3c2', 22);
  if (s.toast && s.time < s.toastUntil) {
    ctx.font = 'italic 600 15px Georgia, serif';
    const tw = ctx.measureText(s.toast).width + 24;
    ctx.fillStyle = 'rgba(20,16,10,0.85)'; rr(ctx, (W - tw) / 2, 66, tw, 26, 8); ctx.fill();
    text(ctx, s.toast, W / 2, 80, 15, '#ffe9a8', 'center');
  }

  // inventory strip with two objects visible
  ctx.fillStyle = 'rgba(12,10,8,0.82)'; rr(ctx, 8, INVENTORY.y - 8, 320, 80, 12); ctx.fill();
  ctx.strokeStyle = '#8a6b3f'; ctx.lineWidth = 2; rr(ctx, 8, INVENTORY.y - 8, 320, 80, 12); ctx.stroke();
  text(ctx, 'TAS RANI', 24, INVENTORY.y + 8, 13, '#c9a227');
  for (let i = 0; i < INVENTORY.slots; i++) {
    const sx = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
    const sy = INVENTORY.y + 16;
    ctx.fillStyle = s.selected === s.inventory[i] ? 'rgba(201,162,39,0.35)' : 'rgba(255,255,255,0.07)';
    rr(ctx, sx, sy, INVENTORY.slot, 48, 8); ctx.fill();
    ctx.strokeStyle = '#8a6b3f'; ctx.lineWidth = 1; rr(ctx, sx, sy, INVENTORY.slot, 48, 8); ctx.stroke();
    const item = s.inventory[i];
    if (item) { drawItemIcon(ctx, item, sx + 32, sy + 24, 48); }
  }
  // progress + hint line
  text(ctx, '3 petunjuk, 2 kunci, 1 cahaya', 1100, INVENTORY.y + 40, 15, '#8b93a7', 'center');
  const step = s.inventory.length;
  text(ctx, `Benda: ${step}/3   Klik: ${s.clicks}`, 1100, INVENTORY.y + 60, 13, '#8b93a7', 'center');
}
