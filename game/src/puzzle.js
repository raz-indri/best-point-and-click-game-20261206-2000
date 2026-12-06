// puzzle.js — one job: what happens when Rani uses something on a hotspot,
// and the 3-clue / 2-key / 1-light chain that wins the game.
import { EXAMINE, NOTE_TEXT, baraLine, baraSays, raniThought } from './dialogue.js';
import { SCENES } from './state.js';

function say(s, line) { s.dialogue = line; }
function toast(s, text) { s.toast = text; s.toastUntil = s.time + 4; }
function give(s, item) { if (!s.inventory.includes(item)) s.inventory.push(item); }

// The chain, in story order: coat pocket -> drawer -> cupboard -> beacon room.
export function useOn(s, itemId, hotspotId) {
  const f = s.flags;
  if (hotspotId === 'drawer' && itemId === 'key' && !f.drawerOpen) {
    f.drawerOpen = true; f.wickFound = true; f.readNote = true;
    give(s, 'wick');
    say(s, raniThought('Klik! Laci terbuka… sumbu baru, dan catatan Ibu. “Minyak di lemari bawah tangga.”'));
    toast(s, NOTE_TEXT);
    return true;
  }
  if (hotspotId === 'lamp' && itemId === 'oilcan' && !f.lampOiled) {
    f.lampOiled = true;
    say(s, raniThought('Minyak dituang ke tangki. Sekarang lampunya butuh sumbu baru.'));
    return true;
  }
  if (hotspotId === 'lamp' && itemId === 'wick' && f.lampOiled && !f.wickFitted) {
    f.wickFitted = true;
    say(s, raniThought('Sumbu baru terpasang rapi. Tinggal api — koreknya ada di saku mantel Pak Bara.'));
    return true;
  }
  if (hotspotId === 'lamp' && itemId === 'wick' && !f.lampOiled) {
    say(s, raniThought('Sumbunya tidak bisa menyala tanpa minyak. Tangkinya masih kering.'));
    return true;
  }
  say(s, raniThought('Itu tidak cocok di sini.'));
  return false;
}

// Plain click (no item selected) on a hotspot.
export function interact(s, hotspotId) {
  const f = s.flags;
  switch (hotspotId) {
    case 'coat':
      if (!f.keyFound) {
        f.keyFound = true; give(s, 'key');
        say(s, raniThought('Di saku mantel — kunci kuningan! Lubang kunci laci meja pasti cocok dengan ini.'));
        toast(s, 'Petunjuk 1 dari 3: kunci laci ada di saku mantel.');
      } else say(s, raniThought('Mantel tua Pak Bara. Sakunya sekarang kosong.'));
      return;
    case 'drawer':
      if (!f.drawerOpen) {
        say(s, raniThought('Terkunci. Lubang kuncinya berbentuk aneh… kuningan tua. Pasti ada kuncinya di pondok ini.'));
        toast(s, EXAMINE.drawerLocked);
      } else {
        say(s, raniThought('Laci terbuka. Sumbu baru dan catatan Ibu sudah kuambil.'));
        toast(s, NOTE_TEXT);
      }
      return;
    case 'cupboard':
      if (!f.drawerOpen) {
        say(s, raniThought('Lemari bawah tangga terkunci rapat… baunya seperti minyak tanah. Mungkin kuncinya bukan di sini.'));
        toast(s, 'Bau minyak tanah menyengat dari balik pintu lemari.');
      } else if (!f.oilFound) {
        f.oilFound = true; give(s, 'oilcan');
        say(s, raniThought('Kaleng minyak! Sesuai catatan Ibu — sekarang naik ke ruang lampu.'));
        toast(s, 'Petunjuk 3 dari 3: minyak di lemari bawah tangga. Naik ke menara!');
      } else say(s, raniThought('Lemari bawah tangga — kaleng minyaknya sudah kuambil.'));
      return;
    case 'window':
      say(s, s.flags.beaconLit
        ? raniThought('Dari jendela bundar, cahaya mercusuar menyapu laut. Kapal-kapal akan pulang dengan selamat.')
        : raniThought('Mercusuar Tanjung Senja gelap gulita. Ombak menghantam karang — kapal-kapal butuh cahaya itu.'));
      return;
    case 'shelf':
      say(s, raniThought('“Badai 1978: lampu padam tiga malam. Minyak di bawah tangga.” — buku catatan penjaga.'));
      toast(s, 'Petunjuk 2 dari 3: minyak disimpan di bawah tangga.');
      return;
    case 'fireplace':
      say(s, raniThought('Api perapian menari. Foto lama di atasnya: Ibu di depan mercusuar yang menyala terang.'));
      return;
    case 'bara':
      f.metBara = true;
      say(s, baraSays(baraLine(s)));
      return;
    case 'stairs':
      s.scene = SCENES.BEACON;
      s.rani.x = 150; s.rani.targetX = 150;
      say(s, raniThought('Tangga spiral menuju ruang lampu. Bau minyak dan garam… lampunya menunggu di atas.'));
      return;
    case 'lamp': {
      if (f.beaconLit) { say(s, raniThought('Cahaya berputar, menyapu laut. Tanjung Senja menyala lagi.')); return; }
      if (f.wickFitted && f.lampOiled) {
        f.beaconLit = true; s.ending = true;
        say(s, raniThought('Api menyambar sumbu — CAHAYA! Mercusuar Tanjung Senja menyala lagi, memantul di atas ombak!'));
        toast(s, 'TAMAT — 3 petunjuk, 2 kunci, 1 cahaya. Tanjung Senja menyala lagi.');
        return;
      }
      if (!f.lampOiled) say(s, raniThought('Tangki minyaknya kering. Tanpa minyak, lampu ini tidak akan menyala.'));
      else if (!f.wickFitted) say(s, raniThought('Minyak sudah terisi, tapi sumbunya hangus. Butuh sumbu baru.'));
      else say(s, raniThought('Semuanya siap — tinggal nyalakan.'));
      return;
    }
    case 'crank':
      say(s, s.flags.beaconLit
        ? raniThought('Engkol lensa berputar pelan, menggerakkan cahaya ke seluruh penjuru laut.')
        : raniThought('Engkol pemutar lensa. Berat — tidak bergerak sebelum lampunya menyala.'));
      return;
    case 'hatch':
      s.scene = SCENES.COTTAGE;
      s.rani.x = 1180; s.rani.targetX = 1180;
      say(s, raniThought('Turun kembali ke pondok.'));
      return;
    case 'sea':
      say(s, s.flags.beaconLit
        ? raniThought('Kapal-kapal di kejauhan mengubah haluan menuju cahaya. Mereka melihat kita.')
        : raniThought('Laut malam yang gelap. Di kejauhan, lampu kapal berkedip — mereka mencari cahaya kita.'));
      return;
    default:
      say(s, raniThought('Tidak ada apa-apa di sini.'));
  }
}
