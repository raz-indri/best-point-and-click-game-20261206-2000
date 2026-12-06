// state.js — one job: hold the whole game state and the flags the NPC remembers.
export const SCENES = { COTTAGE: 'cottage', BEACON: 'beacon' };

export function freshState() {
  return {
    scene: SCENES.COTTAGE,
    time: 0,                 // seconds since load, drives fire flicker / rain
    rani: { x: 220, y: 540, targetX: 220, walking: false, facing: 1, bob: 0 },
    inventory: [],           // ids: 'key', 'wick', 'oilcan'
    selected: null,          // inventory id currently held by the cursor
    flags: {
      keyFound: false,       // brass key taken from the old coat
      drawerOpen: false,     // desk drawer unlocked with the brass key
      wickFound: false,      // wick + note taken from the drawer
      oilFound: false,       // oil can taken from the under-stair cupboard
      lampOiled: false,      // oil poured into the great lamp
      wickFitted: false,     // new wick fitted into the great lamp
      beaconLit: false,      // the light is back on — the win
      metBara: false,        // player has talked to Pak Bara once
      readNote: false,       // player read the drawer note
    },
    dialogue: {
      speaker: 'Rani',
      text: 'Lampunya padam. Kalau malam ini kapal-kapal lewat tanpa cahaya… aku harus menyalakannya lagi.',
      until: 0,              // seconds; 0 = stays until replaced
    },
    toast: '',               // one-line narration under the dialogue box
    toastUntil: 0,
    hover: null,             // hotspot id under the cursor
    ending: false,
    clicks: 0,
    startedAt: Date.now(),
  };
}

// How far along the puzzle chain the player is (0..5), used by the NPC's memory.
export function progressStep(s) {
  const f = s.flags;
  if (f.beaconLit) return 5;
  if (f.wickFitted || f.lampOiled) return 4;
  if (f.oilFound) return 3;
  if (f.drawerOpen) return 2;
  if (f.keyFound) return 1;
  return 0;
}
