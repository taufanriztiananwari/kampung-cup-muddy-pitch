# REVISI KARAKTER — dari pengguna (Bapak), 2026-12-08 06:21 WIB

Diterapkan sebagai putaran perbaikan SETELAH laporan QA Tahap 4 (digabung dengan daftar perbaikan QA), lalu ambil ulang ke-4 screenshot dan QA ulang fokus. JANGAN ubah aturan main, skor, atau jam pertandingan.

## Referensi (HANYA referensi gaya — JANGAN ditempel mentah sebagai sprite)
- `reference/karakter-in-game-mockup.png` — tampilan in-game: pemain kartun chibi berbadan/berwajah, jersey berbeda, nama di bawah tiap pemain (BANG JAGO, CAK ROFIQ, UDIN, ACENG, CECEP). Lawan berbaju biru. Papan iklan atas: KOPI KAMPUNG, MUDDY BOOTS FC, KAMPUNG CUP 2026, TOKO BOLA PAK RT, SATE AYAM BU TINI, BENGKEL LAS JAYA.
- `reference/karakter-roster-poster.png` — poster roster 6 karakter Muddy Boots FC + julukan + stat bar SPEED / POWER / GRIT / MUD RESISTANCE.

## 1. Pemain di lapangan: lingkaran bernomor → karakter kartun chibi
- Gambar tiap pemain secara prosedural di Canvas dengan gaya kartun seperti referensi: badan, wajah, jersey dan ciri khas masing-masing TERLIHAT dari pandangan atas (top-down).
- Nama pemain ditampilkan DI BAWAH tiap pemain di lapangan.
- Tetap 5v5. Golden Eagles tetap berbaju biru.

## 2. Roster Muddy Boots FC (5 starter di lapangan)
| # | Nama | Peran | Ciri visual |
|---|------|-------|-------------|
| 1 | Udin 'The Engine' | gelandang/striker | jersey merah |
| 2 | Bang Jago | kiper | kuning, ikat kepala |
| 3 | Aceng 'The Flash' | sayap | rompi batik, (sandal jepit sebagai ciri di poster) |
| 4 | Cak Rofiq 'The Wall' | bek | hijau no. 4, handuk |
| 5 | Cecep 'The Trickster' | gelandang | biru, rambut keriting |
| 6 | Pak RT 'The Captain' | PELATIH di pinggir lapangan / cadangan | baju kuning, topi — JANGAN jadi pemain ke-6 di lapangan |

## 3. Layar judul/roster
- Tampilkan keenam karakter dengan julukan + stat bar SPEED / POWER / GRIT / MUD RESISTANCE.
- Stat HARUS berpengaruh ke gameplay bila masuk akal (panduan: SPEED → kecepatan gerak; POWER → kekuatan tembakan; GRIT → tekel/stamina; MUD RESISTANCE → efek lambat di bercak lumpur). Nilai konkret diturunkan dari bar relatif di poster; jaga keseimbangan 5v5; JANGAN ubah aturan main/skor/jam.

## 4. Implementasi
- Gambar karakter prosedural di Canvas dengan gaya kartun seperti referensi, ATAU sprite yang di-generate lalu di-embed — bila sesuai aturan kit (self-contained).
- Game TETAP self-contained, NOL external request. JANGAN tempel mentah gambar referensi sebagai sprite.
- Perbaiki juga teks papan iklan atas yang terpotong, bila mudah.

## 5. Screenshot + QA
- Setelah revisi: ambil ulang ke-4 screenshot (perbarui shots.json bila staging title/roster berubah), lalu QA ulang fokus (visual karakter, nama pemain terbaca, roster screen, determinisme, 0 console error, 0 request eksternal).

## 6. Yang TIDAK berubah
- Aturan main, skor, jam pertandingan, state machine, fisika bola, dan struktur dossier/main.ts.

## 7. REVIEW GATE — instruksi pengguna 2026-12-08 06:45 WIB (WAJIB)
- Setelah karakter digambar ulang di putaran perbaikan (Tahap 3b) dan ke-4 screenshot baru diambil: **BERHENTI. JANGAN langsung lanjut ke QA ulang / submission.**
- Tunjukkan dulu ke-4 screenshot baru ke Bapak lewat Ayu dan **TUNGGU persetujuan Bapak**.
- Baru SETELAH Bapak menyetujui, lanjutkan QA ulang fokus dan Tahap 5 (submission).
- Berlaku untuk Developer putaran perbaikan (berhenti setelah screenshot baru selesai) dan QA Auditor (QA ulang hanya jalan setelah ada persetujuan Bapak).

## 8. PUTARAN 2 — dari pengguna (Bapak), 2026-12-08 07:03 WIB ("karakternya seperti yg saya kirim")
- **Alasan:** putaran 3b GAGAL memenuhi permintaan — pemain di lapangan masih token bundar kecil berwajah + nama. Bapak menolak screenshot putaran 3b ("Minta revisi lagi") dan menegaskan karakter harus SEPERTI mockup referensi.
- **Yang diubah (lihat 03-catatan-perbaikan-2.md):**
  - `drawChibiTop` ditulis ulang total: dari cakram top-down menjadi **figur chibi BADAN PENUH yang berdiri** (kepala + jersey + celana + kaki dengan siklus lari + sepatu + bayangan), gaya kartun 3/4 seperti mockup. Skala `(look.size||1) × 1,12` (~72 px pemain biasa, ~82 px kiper/Cak Rofiq). Figur menghadap kiri/kanan mengikuti arah hadap, lengan berayun berlawanan dengan kaki, tangan kiper bersarung putih, handuk Cak Rofiq dan rompi batik Aceng tetap terlihat, nama tetap di bawah kaki. Kiper yang jatuh (`down`) digambar sebagai figur yang terbaring. Ring emas pemain kontrol kini elips di kaki + panah di atas kepala.
  - Siklus lari digerakkan oleh jarak yang benar-benar ditempuh antar render (cache `_rx/_ry/_run/_spd` di objek pemain) — staging screenshot yang membeku merender pose berdiri netral sehingga tetap deterministik.
  - Urutan gambar pemain diurutkan per kedalaman (y naik) supaya figur yang di depan menutupi yang di belakang.
  - Charge bar dipindah ke atas kepala (`p.y - 82`) karena figur lebih tinggi.
  - **Papan iklan atas diperbaiki tuntas:** dua klaster terukur di kiri/kanan HUD (scoreboard x 361..919, stamina x 530..750, HUD bawah y 93 — diukur langsung di browser); tiap papan selebar teks + padding, tidak ada label yang bersentuhan atau tertutup. Satu baris tengah sempat dicoba tapi tertutup stamina bar — diganti dua klaster.
  - Layar judul/roster TIDAK diubah (sudah bagus seperti poster).
- **Yang TIDAK berubah:** semua perbaikan QA putaran 3b dipertahankan (C1, C2, M1, M2, m1, m2, m3); aturan main, skor, jam, state machine, fisika bola, struktur dossier/main.ts tidak berubah; game tetap self-contained, 0 external request.
- **Verifikasi putaran 2:** tes modul 18/18 PASS; sim 18 laga identik dengan 3b (2,0 gol/laga, 0% gol kickoff, 34 gol open play, 129 parry); tes penalti PASS; tes browser 10/10 PASS (0 console error, 0 external request); screenshot 2 run hash-identik.
- **REVIEW GATE tetap berlaku:** setelah screenshot baru selesai, BERHENTI — tunjukkan ke Bapak dulu, tunggu persetujuan, JANGAN lanjut QA ulang / submission.

## 9. PUTARAN 3 — dari pengguna (Bapak), 2026-12-08 07:14 WIB ("seperti ini loh kalian ngerti tidak. kenapa berbeda, dan sangat kaku" + "detail kecil itu penting")
- **Alasan:** putaran 2 DITOLAK Bapak — figur prosedural Canvas masih kaku: semua menghadap penonton, pose berdiri yang sama, tanpa detail. Pendekatan diubah total: **karakter bukan lagi bentuk kode, melainkan ILUSTRASI DETAIL yang di-generate** (gaya persis mockup referensi) lalu di-embed sebagai sprite PNG lokal.
- **Yang diubah (lihat 03-catatan-perbaikan-3.md):**
  - 4 lembar sprite di-generate (gaya ilustrasi persis mockup, latar magenta rata #FF00FF) lalu dipotong jadi **17 sprite PNG transparan** di `game/assets/` (total 1,4 MB) dengan `tools/split-sprites.py`: deteksi latar magenta (hue-based, termasuk bayangan ungu gelap) + connected-component (scipy) + keep-mask per figur supaya piksel figur tetangga tidak bocor ke crop.
  - `game/src/sprites.js` (baru): `loadSprites()` async dengan timeout per gambar + fallback aman; `getSprite()`; `spritesReady()`.
  - `drawChibiTop` ditulis ulang: sprite ilustrasi dipakai bila sudah dimuat (lari / siap kiper / selebrasi / kiper terbaring), figur prosedural putaran 2 dipertahankan sebagai fallback. Figur ~96 px (pemain biasa) / ~110 px (kiper & Cak Rofiq), di-flip mengikuti arah hadap, bob + miring kecil saat berlari, ring emas + panah di atas kepala dipertahankan, nama tetap di bawah kaki. Kiper jatuh: Fajar memakai sprite terbaring khusus; Bang Jago memakai sprite siap yang dirotasi.
  - Pak RT kini sprite ilustrasi (menunjuk ke lapangan) di `drawCoach`; charge bar naik ke `p.y - 96·size - 26`.
  - `main.js`: mode shot `await loadSprites()` sebelum render (screenshot selalu menampilkan sprite); mode live memuat di latar belakang.
  - Staging `stageGoal`: Udin selebrasi digeser ke (285, 315) supaya tidak tertutup Bagas dan label namanya terbaca.
  - Layar judul/roster TIDAK diubah (sudah bagus seperti poster); `drawChibiFront`, `portraitURL`, adegan penalti tetap prosedural.
- **Yang TIDAK berubah:** semua perbaikan QA putaran 3b dipertahankan (C1, C2, M1, M2, m1, m2, m3); aturan main, skor, jam, state machine, fisika bola, struktur dossier/main.ts tidak berubah; game tetap self-contained, 0 external request (17 PNG lokal, disajikan dari localhost:8080).
- **Verifikasi putaran 3:** tes modul 18/18 PASS; sim 18 laga identik dengan 3b/putaran 2 (2,0 gol/laga, 0% gol kickoff, 34 gol open play, 129 parry); tes penalti PASS; tes browser 10/10 PASS (0 console error, 0 external request); screenshot 2 run hash-identik (setelah perbaikan staging terakhir).
- **REVIEW GATE tetap berlaku:** setelah screenshot baru selesai, BERHENTI — tunjukkan ke Bapak dulu, tunggu persetujuan, JANGAN lanjut QA ulang / submission.
