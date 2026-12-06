// shots.js — one job: set up a fixed game state for each screenshot (?shot=...),
// so every screenshot is a real render of the game at a meaningful moment.
import { SCENES } from './state.js';
import { baraSays, baraLine, raniThought } from './dialogue.js';

export function applyShot(s, name) {
  const f = s.flags;
  if (name === 'cover') {
    // The cover: cottage, Rani by the coat, key + oil can in the bag, Bara talking,
    // the dark lighthouse in the round window — all five criteria in one frame.
    f.keyFound = true; f.oilFound = true;
    s.inventory = ['key', 'oilcan'];
    s.rani.x = 300; s.rani.targetX = 300;
    s.hover = { id: 'window', label: 'Jendela Bundar', x: 830, y: 110, w: 190, h: 190 };
    s.dialogue = baraSays('Kunci kuningan itu membuka laci meja. Di dalamnya ada sumbu cadangan… dan sepucuk catatan.');
    s.toast = 'Petunjuk 1 dari 3: kunci laci ada di saku mantel.';
    s.toastUntil = 99999;
    s.clicks = 4;
  } else if (name === 'puzzle') {
    // Mid-puzzle: the drawer is open, wick in hand, note read.
    f.keyFound = true; f.drawerOpen = true; f.wickFound = true; f.readNote = true;
    s.inventory = ['key', 'wick'];
    s.selected = 'wick';
    s.rani.x = 1060; s.rani.targetX = 1060; s.rani.facing = -1;
    s.hover = { id: 'drawer', label: 'Laci Meja', x: 1010, y: 380, w: 170, h: 130 };
    s.dialogue = raniThought('Klik! Laci terbuka… sumbu baru, dan catatan Ibu. “Minyak di lemari bawah tangga.”');
    s.toast = 'Catatan Ibu: “Minyak di lemari bawah tangga.”';
    s.toastUntil = 99999;
    s.clicks = 9;
  } else if (name === 'beacon') {
    // The beacon room, lamp oiled and wick fitted, about to light.
    f.keyFound = true; f.drawerOpen = true; f.wickFound = true; f.oilFound = true;
    f.lampOiled = true; f.wickFitted = true;
    s.scene = SCENES.BEACON;
    s.inventory = ['key', 'oilcan'];
    s.rani.x = 500; s.rani.targetX = 500;
    s.hover = { id: 'lamp', label: 'Lampu Besar', x: 480, y: 130, w: 320, h: 300 };
    s.dialogue = raniThought('Minyak terisi, sumbu terpasang. Tinggal api — dan Tanjung Senja menyala lagi.');
    s.clicks = 14;
  } else if (name === 'ending') {
    // The win: the light is back on, sweeping the sea.
    f.keyFound = true; f.drawerOpen = true; f.wickFound = true; f.oilFound = true;
    f.lampOiled = true; f.wickFitted = true; f.beaconLit = true;
    s.scene = SCENES.BEACON;
    s.ending = true;
    s.inventory = ['key', 'oilcan'];
    s.rani.x = 300; s.rani.targetX = 300;
    s.dialogue = raniThought('Api menyambar sumbu — CAHAYA! Mercusuar Tanjung Senja menyala lagi, memantul di atas ombak!');
    s.toast = 'TAMAT — 3 petunjuk, 2 kunci, 1 cahaya. Tanjung Senja menyala lagi.';
    s.toastUntil = 99999;
    s.clicks = 18;
  }
}
