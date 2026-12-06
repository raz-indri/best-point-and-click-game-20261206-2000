# 3 Petunjuk, 2 Kunci, 1 Cahaya — Mercusuar Tanjung Senja

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/raz-indri/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/raz-indri/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

Game point-and-click orisinal untuk bounty [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000) di make.fun.

## Cerita

Badai semalam memadamkan lampu Mercusuar Tanjung Senja, dan kapal-kapal akan lewat sebelum fajar. Rani, magang penjaga mercusuar, harus menyalakan lagi lampunya — dengan bantuan Pak Bara, penjaga tua yang mengingat segalanya.

## Cara bermain

Klik hotspot untuk berjalan dan berinteraksi. Klik benda di inventory, lalu klik hotspot untuk menggunakannya. Tombol `1`/`2`/`3` memilih benda, `Esc` menutup dialog.

**Rantai puzzle — 3 petunjuk, 2 kunci, 1 cahaya:**

1. Periksa saku **mantel tua** → temukan **Kunci Kuningan** (petunjuk 1).
2. Buka **laci meja** dengan kunci itu → **Sumbu Baru** + catatan Ibu (petunjuk 2: buku catatan penjaga).
3. Ambil **Kaleng Minyak** dari **lemari bawah tangga** (petunjuk 3).
4. Naik tangga spiral ke **ruang lampu**: tuang minyak, pasang sumbu, nyalakan — cahaya Tanjung Senja kembali menyapu laut.

Pak Bara mengingat apa yang sudah kau lakukan: dialognya berubah di setiap langkah rantai.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Game statis murni (canvas 2D, tanpa network, tanpa library): `game/index.html` + modul ES di `game/src/`.

## Struktur source

- `game/src/main.js` — boot + game loop
- `game/src/state.js` — state game + flag yang diingat NPC
- `game/src/scenes.js` — dua ruangan + definisi hotspot
- `game/src/dialogue.js` — semua dialog + ingatan Pak Bara
- `game/src/puzzle.js` — logika rantai puzzle
- `game/src/render.js` — semua gambar canvas (dua ruangan, karakter, UI)
- `game/src/input.js` — mouse/keyboard, kursor, jalan Rani
- `game/src/audio.js` — suara sintetis WebAudio (tanpa file)
- `game/src/shots.js` — preset state untuk screenshot
