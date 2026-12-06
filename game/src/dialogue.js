// dialogue.js — one job: every line anyone says, and how Pak Bara remembers
// what the player has already done (the NPC's memory lives in the flags).
import { progressStep } from './state.js';

export const ITEM_NAMES = {
  key: 'Kunci Kuningan',
  wick: 'Sumbu Baru',
  oilcan: 'Kaleng Minyak',
};

// What Pak Bara says when you click him. He remembers the puzzle chain.
export function baraLine(s) {
  const step = progressStep(s);
  if (s.flags.beaconLit) return 'Lihat itu, Nak. Cahaya Tanjung Senja kembali menyapu laut. Kau penjaga mercusuar sungguhan sekarang.';
  if (step === 4) return 'Sumbu terpasang, minyak terisi… tinggal nyalakan. Koreknya di saku mantelku — ambil, jangan ragu.';
  if (step === 3) return 'Kaleng minyak itu… ah, kau menemukannya di lemari bawah tangga. Cepat naik, Nak, lampunya menunggu.';
  if (step === 2) return 'Sumbu baru ada di laci itu, kan? Catatan ibumu masih di sana — dia selalu menuliskan segalanya.';
  if (step === 1) return 'Kunci kuningan itu membuka laci meja. Di dalamnya ada sumbu cadangan… dan sepucuk catatan.';
  if (!s.flags.metBara) return 'Kau datang tepat waktu, Rani. Lampu mercusuar padam sejak badai semalam, dan kapal-kapal akan lewat sebelum fajar.';
  return 'Mantel tuaku di gantungan — periksa sakunya. Penjaga lama selalu menyimpan kunci di tempat yang sama.';
}

export function raniThought(text) { return { speaker: 'Rani', text }; }
export function baraSays(text) { return { speaker: 'Pak Bara', text }; }

// Narration lines for hotspot examines (first look, before the puzzle moves).
export const EXAMINE = {
  coat: 'Mantel tua Pak Bara. Sakunya menggembung — ada sesuatu yang keras di dalam.',
  drawerLocked: 'Laci meja terkunci. Lubang kuncinya berbentuk aneh… kuningan tua.',
  drawerOpen: 'Laci terbuka. Di dalamnya: sumbu baru yang masih terbungkus kain, dan sepucuk catatan.',
  window: 'Dari jendela bundar ini terlihat mercusuar Tanjung Senja — gelap, tanpa cahaya. Ombak menghantam karang.',
  shelf: 'Buku catatan penjaga, tahun demi tahun. “Badai 1978: lampu padam tiga malam. Minyak di bawah tangga.”',
  fireplace: 'Api perapian menari. Di atasnya tergantung foto lama: ibumu di depan mercusuar yang menyala.',
  stairs: 'Tangga spiral menuju ruang lampu, di puncak menara. Gelap di atas sana.',
  cupboard: 'Lemari bawah tangga. Bau minyak tanah menyengat dari dalamnya.',
  lampDark: 'Lampu besar mercusuar. Kacanya berdebu, sumbunya hangus, tangki minyaknya kering.',
  lampOiled: 'Tangki minyak sudah terisi. Tinggal sumbu baru, lalu api.',
  crank: 'Engkol pemutar lensa. Berat — tidak bergerak sebelum lampunya menyala.',
  beaconLit: 'Cahaya itu berputar lagi, menyapu laut. Kapal-kapal akan melihat Tanjung Senja malam ini.',
};

export const NOTE_TEXT = 'Catatan Ibu: “Rani — kalau lampu padam, jangan panik. Kunci laci di saku mantel ayahmu. Sumbu cadangan di laci. Minyak di lemari bawah tangga. Nyalakan dari ruang lampu. — Ibu.”';
