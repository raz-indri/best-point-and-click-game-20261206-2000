// scenes.js — one job: describe the two rooms and every clickable hotspot in them.
// A hotspot: { id, label, x, y, w, h, walkX, verb } — rect in canvas pixels (1280x720).
import { SCENES } from './state.js';

export const HOTSPOTS = {
  [SCENES.COTTAGE]: [
    { id: 'coat',      label: 'Mantel Tua',     x: 60,  y: 210, w: 110, h: 190, walkX: 180 },
    { id: 'shelf',     label: 'Rak Buku',       x: 210, y: 150, w: 130, h: 210, walkX: 300 },
    { id: 'fireplace', label: 'Perapian',       x: 420, y: 300, w: 180, h: 220, walkX: 510 },
    { id: 'bara',      label: 'Pak Bara',       x: 640, y: 380, w: 110, h: 160, walkX: 700 },
    { id: 'window',    label: 'Jendela Bundar', x: 830, y: 110, w: 190, h: 190, walkX: 900 },
    { id: 'drawer',    label: 'Laci Meja',      x: 1010, y: 380, w: 170, h: 130, walkX: 1060 },
    { id: 'cupboard',  label: 'Lemari Tangga',  x: 1150, y: 400, w: 110, h: 150, walkX: 1130 },
    { id: 'stairs',    label: 'Tangga ke Menara', x: 1180, y: 90, w: 90, h: 300, walkX: 1180 },
  ],
  [SCENES.BEACON]: [
    { id: 'lamp',   label: 'Lampu Besar',    x: 480, y: 130, w: 320, h: 300, walkX: 640 },
    { id: 'crank',  label: 'Engkol Lensa',   x: 880, y: 420, w: 130, h: 120, walkX: 900 },
    { id: 'hatch',  label: 'Tangga Turun',   x: 60,  y: 430, w: 120, h: 130, walkX: 150 },
    { id: 'sea',    label: 'Laut Malam',     x: 150, y: 60,  w: 980, h: 180, walkX: 640 },
  ],
};

export function hotspotsFor(scene) { return HOTSPOTS[scene] ?? []; }

export function hotspotAt(scene, px, py) {
  for (const h of hotspotsFor(scene)) {
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}

// Inventory bar geometry (shared by render + input so clicks line up).
export const INVENTORY = { x: 24, y: 636, slot: 64, gap: 10, slots: 4 };
export const DIALOGUE = { x: 24, y: 556, w: 1232, h: 68 };
