# 04 — LAPORAN QA (Tahap 4 dari 5)
## Bounty make.fun: "Make the best soccer game" — KAMPUNG CUP

| Item | Isi |
|---|---|
| Game | KAMPUNG CUP — Underdogs of the Muddy Pitch (5v5 arcade, 1280×720) |
| Build yang diaudit | `~/workspace/makefun-soccer-game/`, source game 15 file / 105.006 byte, 4 screenshot |
| Auditor | Tahap 4 — QA Auditor |
| Tanggal audit | Selasa 2026-12-08, ~06:17–07:00 WIB (deadline 23:00 WIB) |
| **VONIS AKHIR** | **⛔ NO-GO — jangan lanjut ke Tahap 5 sebelum perbaikan Critical diperbaiki + diverifikasi ulang** |
| Ringkasan temuan | **Critical 2 · Major 2 · Minor 3** (detail §5) |

> **Catatan ruang lingkup (dari koordinator, 06:22 WIB):** revisi karakter
> (lingkaran bernomor → karakter kartun chibi bernama) SUDAH diminta pengguna
> dan akan dikerjakan sebagai putaran perbaikan setelah laporan ini
> (`REVISI-KARAKTER.md`). Maka audit ini menilai build saat ini apa adanya;
> penilaian visual dibatasi pada **layout, HUD, dan keterbacaan** — detail
> rendering lingkaran pemain TIDAK dinilai (akan diganti). Vonis mekanik,
> timing, dossier, dan determinisme tetap berlaku penuh. Empat screenshot di
> bawah adalah **baseline pra-revisi**.

---

## 1. METODE PENGUJIAN

Audit independen — tidak ada klaim Developer yang diterima tanpa diuji ulang.
Tiga lapis pengujian, semua terhadap kode yang sama dengan yang diserahkan:

| Lapis | Cara | Cakupan |
|---|---|---|
| A. Browser nyata (server asli) | Playwright + Chromium headless (`~/.cache/ms-playwright`, chromium-1255), `node serve.ts` port 8080, viewport 1280×720 | 3 pertandingan penuh AI-vs-AI (Amateur / Semi-Pro / Pro, tanpa input — idle assist mengemudikan pemain kontrol), pantau console error / pageerror / request gagal / request eksternal, tangkap layar gol & akhir, uji Play Again, pause/resume, quit-to-title |
| B. Browser terinstrumentasi | Salinan `game/` di `/tmp/qa-instr/` (IDENTIK kecuali `main.js` mengekspos `window.__dbg` untuk observasi; game asli TIDAK diubah), port 8081 | Posisi kiper live, tembakan paksa ke gawang, drop-ball, penalti dimainkan manusia (mouse + Space), golden goal, kontrol manusia (gerak / sprint / Space / K / klik mouse / Tab / P / M), goal kick, freeze idle-assist, FPS |
| C. Modul langsung (Node) | Impor modul asli `game/src/*.js` di Node, tanpa DOM | 41 assert: batas `checkGoal`, pantul tiang, drop-ball, jam, alur seri → ET → penalti, sudden death, golden goal, throw-in/corner/goal kick, catch/parry kiper |
| D. Simulasi keseimbangan | Harness Node yang menjalankan modul asli persis seperti `main.js step()` (update hanya saat `play`/`extratime`), 6 pertandingan per kesulitan, 18 total | Skor, pencetak gol per peran, gol kickoff, catch/parry kiper |
| E. Teknis & artefak | `sha256sum`, `diff -r`, `node --check`, grep, `main.ts` 2×, `take-shots.mjs` 2× | Determinisme, dossier, vendor, larangan, ukuran file |

**Bukti tersimpan (bukan deliverable, hanya arsip QA):** harness di
`/tmp/qa-soccer/` (`matches.mjs`, `instr-tests.mjs`, `instr2-tests.mjs`,
`instr3-tests.mjs`, `instr4-tests.mjs`, `module-tests.mjs`,
`sim-balance.mjs`, `matches.json`, `instr*.json`, `sim-balance.json`,
screenshot live `goal-*.png`, `ending-*.png`, `live-midmatch.png`,
`penalty-aim.png`, `penalty-ending.png`).

---

## 2. HASIL PER ITEM

### 2.1 Pertandingan penuh (Lapis A — server asli, AI-vs-AI)

| Kesulitan | Skor akhir | Durasi (wall) | Half-time | Error / req eksternal |
|---|---|---|---|---|
| Amateur | **MUD 9 — 1 GLD** | 160,5 dtk | 4–1, tercatat | 0 / 0 |
| Semi-Pro | **MUD 5 — 3 GLD** | 154,6 dtk | 3–0, tercatat | 0 / 0 |
| Pro | **MUD 10 — 5 GLD** | 172,8 dtk | 5–3, tercatat | 0 / 0 |

- Semua pertandingan mencapai HALF-TIME → FULL TIME dengan layar akhir
  (skor, Shots, Possession %, daftar pencetak gol) + tombol Play Again /
  Change Difficulty / Back to Title. **PASS.**
- Play Again memulai pertandingan baru (skor 0–0, jam berjalan). Pause (P)
  → overlay PAUSED → Resume kembali bermain; Quit → title. Restart Match
  dari menu pause → skor 0–0, babak 1. **PASS.**
- **0 console error, 0 pageerror, 0 request gagal, 0 request eksternal**
  di ketiga pertandingan + semua sesi terinstrumentasi. Semua request
  `http://localhost:8080/...` (15 file). **PASS.**
- Jam berjalan benar: half-time tercapai pada wall ~73–85 dtk untuk 60 dtk
  sim (headless ~0,7–0,8× kecepatan nyata — artefak rendering headless,
  bukan bug: jam digerakkan `dt` sim, bukan wall clock). **PASS.**
- ⚠️ **MUD (tim pemain) menang di SEMUA kesulitan, termasuk Pro 10–5.**
  Gradien kesulitan tidak terbukti; Pro justru paling timpang untuk MUD
  (lihat §2.4). Bukan kegagalan fungsional, tapi sinyal balance — lihat
  cacat Major M1.

### 2.2 Mekanik inti (Lapis B + C)

| # | Uji | Hasil |
|---|---|---|
| G1 | Gol hanya di antara tiang (modul, 10 assert batas) | **PASS** — y=300/420 persis BUKAN gol; y=301/419 gol; bola dimiliki BUKAN gol; pusat belum melewati garis penuh BUKAN gol |
| G2 | Bola keluar di luar tiang → bukan gol (browser) | **PASS** — bola melewati garis di y=250 → Corner (bukan gol) |
| G3 | Pantul tiang (modul) | **PASS** — `vx` berbalik, event `post` terpancar |
| G4 | Kiper tangkap bola lambat (modul) | **PASS** — bola 200 px/dtk ke kiper → ditangkap |
| G5 | Kiper tepis bola keras / parry (modul + sim 18 pertandingan) | **FAIL — 0 parry dalam 18 pertandingan** (lihat Critical C1) |
| G6 | Drop-ball (modul: bola diam 3,2 dtk) | **PASS** — owner diberikan + feed "Drop ball" |
| G7 | Drop-ball (browser) | **INCONCLUSIVE** — bola yang diletakkan diam diambil pemain dalam 1,6 dtk (bukan jalur drop-ball); mekanisme terbukti di modul (G6), dan tidak ada soft-lock dalam 3 pertandingan penuh browser |
| G8 | Throw-in / corner / goal kick — atribusi benar (modul) | **PASS** — throw ke lawan last-touch; corner bila penyerang menyentuh terakhir; goal kick bila bek/kiper |
| G9 | Bola macet di belakang gawang | **PASS** (modul) — restart langsung, tidak menunggu 3 dtk |
| G10 | Golden goal ET (browser, manusia-memicu) | **PASS** — gol di ET → layar akhir win 3–2, pencetak "Agus 95'" |
| G11 | Penalti dimainkan manusia (browser: mouse aim + Space) | **PASS** — 4 tendangan manusia, sudden death, berakhir 4–3, layar akhir menampilkan "(Pen 4 — 3)" |
| G12 | Penalti — jalur lengkap (modul) | **PASS** — seri → ET → penalti → ending; sudden death; early-decision |
| G13 | Penalti — AI menendang otomatis | **PASS** — giliran Eagles resolve sendiri setelah ~1,6 dtk |
| G14 | Jam: 60 dtk sim = 45 menit; 67:24 persis | **PASS** — `formatClock`: half1 60 dtk → 45:00; half2 29,8667 dtk → **67:24**; ET 30 dtk → 112:30 |
| G15 | Kiper berdiri di gawang yang benar (browser live) | **FAIL — Critical C1** — Dedi (MUD) di x=104 (gawang KIRI = gawang yang diserang MUD); Fajar (GLD) di x=1176 (gawang KANAN) |
| G16 | Tembakan tepat sasaran dari dalam kotak (browser, 4× paksa) | **FAIL — Critical C1** — tembakan y=360/330/310/305 dari x=320 SEMUA ditangkap kiper SENDIRI (pemain 0, tim 0) |
| G17 | Goal kick menempatkan bola di gawang bertahan (browser) | **FAIL — Critical C1** — goal kick MUD menaruh bola di (104,360), gawang LAWAN (teleport ±1070 px) |
| G18 | Kontrol manusia: gerak, sprint, stamina | **PASS** — KeyD menggerakkan pemain +44 px/dtk; sprint menguras stamina 100 → 64 dalam 1,2 dtk |
| G19 | Kontrol manusia: Space charge-shoot | **PASS** — charging=true, charge 0,67, `stats.shots[0]` 0 → 1, bola lepas |
| G20 | Kontrol manusia: klik kiri mouse = pass | **PASS** — `passTarget` terisi, bola meluncur ke rekan |
| G21 | Kontrol manusia: K/X pass | **FAIL — Major M2** — tidak terjadi apa-apa bila tidak ada rekan dalam kerucut hadap (lihat §5) |
| G22 | Kontrol manusia: Tab/Q ganti pemain | **FAIL — Minor m1** — Tab berpindah tapi auto-switch mengembalikan dalam ~100 ms |
| G23 | Kontrol manusia: P pause, M mute | **PASS** — pause/resume; mute false → true, tombol "Sound: OFF" |
| G24 | Idle assist — pemain kontrol dibantu AI saat tanpa input | **FAIL — Critical C2** — pemain kontrol membeku 0,0 px selama 5,3 dtk (bola bergerak 169,7 px) |
| G25 | Performa | **PASS** — 60,2 fps headless (301 frame / 5 dtk) |
| G26 | Penalti sudden death — giliran setara | **FAIL — Minor m2** — shootout berakhir 4–3 tanpa tendangan ke-4 GLD |

### 2.3 Simulasi keseimbangan (Lapis D — 18 pertandingan, modul asli)

| Metrik | Hasil |
|---|---|
| MUD menang / seri / GLD menang | **11 / 0 / 7** (Amateur 3–3, Semi-Pro 3–3, **Pro 5–1 untuk MUD**) |
| Total gol | 230 (rata-rata **12,8 gol/pertandingan**; skor seperti 13–5, 11–7) |
| Gol ≤3 dtk setelah kickoff | **230 dari 230 (100%)** — 0 gol >5 dtk setelah kickoff |
| Gol dari open play | **0** |
| Gol per peran pencetak | **DF 212 (92%)**, FW 16, MF 2 — Agus (MUD DF) 124 gol, Bagas (GLD DF) 88; Bimo (kapten/FW) **2 gol** |
| Keeper catch | 388 total; **parry (save) 0** |
| Post (kena tiang) | 152 event |

Interpretasi: pertandingan mengalami degenerasi menjadi **loop kickoff-goal**
— kickoff → serangan kilat mencetak gol dalam ~2 dtk → kickoff lagi.
Serangan dari open play tidak pernah mencetak gol dalam 18 pertandingan.
Lihat Major M1.

### 2.4 Screenshot (Lapis E)

| # | File | Ukuran | Dimensi | Hash (2 run ulang) |
|---|---|---|---|---|
| 1 | `1-kickoff.jpg` | 98.408 B | 1280×720 | `4a82e7b2…537bb6` — identik 2×, cocok dengan file Developer |
| 2 | `2-goal.jpg` | 110.459 B | 1280×720 | `8df431e4…783082` — identik 2× |
| 3 | `3-title.jpg` | 105.773 B | 1280×720 | `f33ac432…a1a016` — identik 2× |
| 4 | `4-fulltime.jpg` | 86.998 B | 1280×720 | `63981a75…681439` — identik 2× |

- **Determinisme PASS** — `take-shots.mjs` 2× → byte-identik; sama dengan
  file yang diserahkan Developer.
- **Shot 1 (cover) PASS** — keenam elemen wajib terlihat dalam satu frame:
  lapangan lengkap, dua gawang + jaring, dua tim (oranye vs navy, bernomor),
  bola di titik tengah, scoreboard `MUD 0 — 0 GLD` + clock `00:00` +
  `1ST HALF`. HUD besar, bold, kontras tinggi.
- **Shot 2 PASS** — banner `GOAL!` besar, `Bimo 67' — his second of the
  night!`, skor 2–1, jam 67:24, 2ND HALF, bola di jaring kiri, kiper
  tergeletak, confetti, feed 3 baris.
- **Shot 3 PASS** — title lengkap: judul, subjudul, cerita, kedua skuad +
  nama/nomor/peran, kesulitan Semi-Pro terpilih, tombol START MATCH,
  How to Play, kredit.
- **Shot 4 PASS** — `FULL TIME — MUDDY BOOTS WIN THE CUP!`, trofi
  `★ CHAMPIONS ★`, skor 2–1, statistik (Shots 9–6, Possession 54%–46%,
  Scorers), Play Again / Change Difficulty / Back to Title.
- **Tampilan juri 768×480 PASS** — shot 1 & 2 diperkecil ke 768×480:
  scoreboard + jam tetap terbaca penuh; lapangan, gawang, tim, bola tetap
  jelas. (Catatan Minor: teks feed mengecil tapi masih terbaca; papan iklan
  atas sudah sulit dibaca pada ukuran ini — kosmetik.)
- ⚠️ Shot 1 memperlihatkan cacat C1 secara visual: kiper oranye (#1)
  berdiri di gawang KIRI — gawang yang diserang tim oranye sendiri.

### 2.5 Teknis / dossier / larangan (Lapis E)

| # | Uji | Hasil |
|---|---|---|
| T1 | `main.ts` 2 run → `out/` vs `out2/` | **PASS** — exit 0 dua kali (~1,1 dtk), `diff -r` identik, sha256 dossier sama (`15987c73…`) |
| T2 | `dossier.json` | **PASS** — 645.542 byte (< 1,5 MiB); schema `makefun/dossier/v1`; cover 0; 4 gambar; teks source 15 file / 105.006 byte, utuh tanpa pemotongan (< 160 KiB) |
| T3 | `game/` | **PASS** — 15 file, 105.006 byte (cap 993 file / 48 MiB); `index.html` 6.765 byte (< 1 MiB) |
| T4 | `vendor/makefun-game.ts` | **PASS** — sha256 `dc67187521b2…` cocok dengan kedua kit lokal, tanpa diubah |
| T5 | Sintaks | **PASS** — `node --check` 14 file `game/src/*.js` lolos; `main.ts`/`serve.ts` (TypeScript) jalan via type-stripping Node 24 (`main.ts` exit 0, `serve.ts` HTTP 200) |
| T6 | `eval` / `new Function` | **PASS** — 0 temuan di `game/` |
| T7 | `Math.random` / `Date.now` di simulasi | **PASS** — `Math.random` hanya `audio.js:36,157` (noise buffer + whistle penonton, bukan sim); `Date.now` hanya `main.js:30` (seed live-play) dan `ui.js:222` (kunci banner, bukan sim) |
| T8 | URL http(s) di `game/` | **PASS** — 0 temuan; tanpa fetch/CDN/font luar |
| T9 | Secret di repo | **PASS** — tidak ada kredensial/API key; wallet hanya di `.makefun/owner.json` (sebagaimana mestinya) |
| T10 | `.gitignore` | **PASS** — `out/ out2/ node_modules/ .DS_Store`; `vendor/` TIDAK di-ignore |
| T11 | `main.ts` stdlib-only | **PASS** — hanya `node:fs`, `node:path`, `node:url` + `./vendor/makefun-game.ts` |
| T12 | Audio | **SEBAGIAN** — 11 SFX + musik chiptune ada di `audio.js`; AudioContext dibuat setelah gestur pertama; mute berfungsi; **audibilitas tidak dapat diverifikasi di headless** (0 console error saat Start — tidak ada exception audio). Perlu cek dengar di Chrome desktop saat finalist review. |
| T13 | README badge | **CATATAN TAHAP 5** — README hanya punya 1 badge (link bounty); spesifikasi menuntut 3 badge live make.fun dari API — wajib ditambah Tahap 5 (bukan kegagalan game) |

### 2.6 Klaim Developer — verifikasi silang

| Klaim | Status QA |
|---|---|
| V1 vendor sha256 cocok | ✅ terkonfirmasi (T4) |
| V2 sintaks lolos | ✅ terkonfirmasi (T5) |
| V3 4 screenshot, ukuran, tanpa console error | ✅ terkonfirmasi (§2.4; 0 error di semua sesi QA) |
| V4 determinisme screenshot | ✅ terkonfirmasi (2 run byte-identik) |
| V5 determinisme main.ts, dossier 645.542 B | ✅ terkonfirmasi (T1–T2) |
| V6 0 request eksternal, 0 eval, Math.random/Date.now hanya non-sim | ✅ terkonfirmasi (T6–T8) |
| V7 playtest penuh Semi-Pro | ✅ setara — 3 pertandingan penuh QA selesai |
| V8 AI-vs-AI 6–5 + golden-goal ET | ⚠️ **tidak direproduksi persis** (seed berbeda) — tapi jalur yang sama terverifikasi: 3 pertandingan QA berakhir 9–1 / 5–3 / 10–5; golden goal terverifikasi live di browser (G10). Skor 6–5 masuk akal dalam varians sim (rentang sim 2–3 s.d. 13–16) |
| V9 jalur seri → penalti via harness | ✅ terkonfirmasi + ditingkatkan: penalti **dimainkan manusia di browser** (G11), bukan hanya harness |
| V10 jam 0,75 menit/detik; 67:24 | ✅ terkonfirmasi (G14) |
| "Kiper: catch, parry, dive" | ❌ **parry tidak pernah terjadi** (G5, C1); dive terjadi tapi ke arah yang salah (mengejar tembakan tim sendiri) |
| "Idle assist memperbaiki pemain membeku (V7 27–0)" | ❌ **perbaikan hanya bekerja sebelum input pertama** (C2) |
| "Crowd titik-titik, papan iklan tertutup scoreboard" | ✅ diamati; dicatat Minor (ditunda ke putaran revisi) |

---

## 3. BUKTI VISUAL (dari pengujian live, bukan staging)

- **Kickoff-goal dalam 90 detik pertandingan** (`live-midmatch.png`):
  skor sudah 1–0 pada jam 01:30, pencetak **Agus (DF) 1'**, banner GOAL!
  aktif. Kiper oranye #1 berdiri di dalam gawang kiri; kiper navy #1 di
  gawang kanan — masing-masing di gawang yang diserang timnya sendiri.
- **Penalti manusia** (`penalty-aim.png`): layar `PENALTY SHOOTOUT`,
  `MUD 0 — 0 GLD`, instruksi aim, power bar, gawang + penendang #9,
  scoreboard `MUD 1 — 1 GLD 112:30 PENALTIES`. Render benar.

---

## 4. YANG BERFUNGSI BAIK (dicatat agar tidak rusak saat perbaikan)

- Loop pertandingan lengkap: title → countdown → play → goal → restart →
  half-time → play → full-time / ET golden goal / penalti → ending →
  Play Again. Semua layar akhir (Menang/Seri/Kalah) tercapai dan teruji.
- Geometri gol ketat dan benar (G1–G3); restart benar (G8–G9).
- Determinisme penuh: screenshot + dossier byte-identik antar run.
- 0 error / 0 request eksternal di semua sesi; 60,2 fps headless.
- HUD besar dan terbaca di 768×480; 4 screenshot memenuhi semua gate
  ukuran/format dan memuat semua elemen wajib.
- Kontrol dasar (gerak, sprint + stamina, Space charge-shoot, klik mouse
  pass, pause, mute) berfungsi.

---

## 5. DAFTAR CACAT

### Critical

#### C1 — Kiper menjaga gawang yang SALAH (inversi) — beserta 4 gejala
**Tingkat: Critical.** Mekanik inti (kiper) terbalik terhadap spesifikasi
(§5.3: kiper menjaga gawang sendiri; §4.5) dan terhadap kode game itu
sendiri (`checkGoal`, `ownGoalX`, `doRestart`, dan staging shot 2 — yang
menaruh kiper Eagles di gawang KIRI, tempat yang benar).

Bukti:
- Live browser: Dedi (MUD GK) di **(104, ~340)** — garis gawang KIRI;
  Fajar (GLD GK) di **(1176, ~349)** — garis gawang KANAN. Padahal MUD
  menyerang kiri dan bertahan kanan (dan sebaliknya untuk GLD).
- 4/4 tembakan paksa tepat sasaran dari x=320 (y=360/330/310/305 — termasuk
  dekat tiang y=305) **ditangkap kiper sendiri** (pemain 0, tim 0).
- Goal kick MUD menaruh bola di **(104,360)** — ujung lapangan yang salah
  (teleport ±1070 px); setelah restart bola dimiliki Dedi di sana.
- **Parry 0× dalam 18 pertandingan simulasi** (388 catch). Mekanik
  "menepis bola keras" yang disyaratkan spek adalah dead code dalam live
  play. Dive kiper pun mengejar tembakan tim sendiri.

Akar (satu inversi tanda di 3 tempat — `players.js` memakai "gawang
sendiri = kiri untuk tim 0", `ball.js`/`ownGoalX` memakai "kanan"):
- `game/src/data.js:22` — Dedi `hx: 115` (harus 1165);
  `data.js:29` — Fajar `hx: 1165` (harus 115).
- `game/src/players.js:265` — `lineX`: tim 0 → `PITCH.x + 14` (harus
  `PITCH.x + PITCH.w - 14`); tim 1 sebaliknya.
- `game/src/players.js:284` — `towardMe`: tim 0 → `ball.vx < 0` (harus
  `> 0`); tim 1 sebaliknya.
- `game/src/players.js:310-314` — `inMyBox`: tim 0 → kotak KIRI (harus
  kotak KANAN: `ball.x > PITCH.x + PITCH.w - PENALTY_BOX.depth`); tim 1
  sebaliknya; tanda step-out (`lineX ± 26`) ikut dibalik.
- `game/src/ball.js:112` — `movingAtGoal`: tim 0 → `ball.vx > 0` (harus
  `< 0`); tim 1 sebaliknya.

Dampak bila tidak diperbaiki: pemain manusia hampir tidak bisa mencetak gol
tepat sasaran dari dalam kotak (ditangkap kiper sendiri); goal kick
teleport melintasi lapangan; tidak ada penyelamatan kiper yang sesungguhnya;
juri/finalist review yang paham sepak bola langsung melihat kiper berdiri
di gawang yang salah (terlihat di shot 1).

#### C2 — Idle assist MATI setelah input pertama → pemain kontrol MEMBEKU
**Tingkat: Critical.** Ini menghidupkan kembali persis bug V7 yang idle
assist dibuat untuk memperbaiki (Developer §5 butir 1: pemain membeku
tanpa input → Eagles menang 27–0).

Akar:
- `game/src/main.js:160` — `state.time += dt` hanya berjalan di layar
  `title`. Selama pertandingan `state.time` BEKU.
- `game/src/main.js:174` — input apa pun mengeset
  `state.lastInputT = state.time` (nilai beku).
- `game/src/players.js:419` — `idle = state.time - lastInputT > 2`.
  Setelah input pertama, `idle` = 0 > 2 = **false selamanya** sampai
  `startMatch` berikutnya (yang me-reset `lastInputT = -10`).

Bukti live (browser terinstrumentasi): setelah satu sentuhan tombol selama
`play` (`inputRegistered: true`, `lastInputT == time == 0.5`), pemain
kontrol (Bimo) diam di **(636,321) selama 5,3 detik** (53 sampel @10 Hz,
`controlledId` konstan, layar `play`) — **perpindahan 0,0 px** sementara
bola bergerak 169,7 px pada jendela yang sama. Pemain terdekat bola dari
tim manusia berdiri diam sementara lawan menyerang.

Perbaikan presisi: majukan jam yang dipakai idle check selama pertandingan
— mis. `state.time += dt` di `step()` untuk semua layar kecuali
`paused`/`ending` (atau akumulator `playT` terpisah yang dipakai
`players.js:419`). Lalu uji ulang L1: setelah input + 5 dtk lepas tangan,
pemain kontrol harus bergerak (digemudikan AI).

### Major

#### M1 — Pertandingan degenerasi menjadi loop kickoff-goal; open play tidak pernah mencetak gol
**Tingkat: Major.** Game selesai dan berakhir, tapi "pertandingan sepak
bola"-nya tidak ada: tidak ada build-up, tidak ada ketegangan menit akhir.

Bukti (simulasi modul asli, 18 pertandingan): **230/230 gol dicetak ≤3
dtk setelah kickoff; 0 gol >5 dtk setelah kickoff; 0 gol dari open play.**
Rata-rata 12,8 gol/pertandingan (skor 13–5, 11–7, 9–5). Tiga pertandingan
browser mengonfirmasi pola yang sama (gol pertama Pro pada jam 01:21;
Amateur 9–1). Mekanisme: striker kickoff menggiring tanpa hadangan
(bek lawan di posisi home, jauh), lalu mengoper ke rekan paling dalam
(DF) atau menembak dari `oppRange` 240–300 px; kiper (yang posisinya
salah, C1) melacak bola dengan faktor 0,55 sehingga tembakan far-post
lolos. Begitu serangan kickoff gagal, open play mandul sampai kickoff
berikutnya (atau akhir babak) — rentang tanpa gol terpanjang 21–70 dtk
sim per pertandingan.

Gejala pendukung:
- **Pencetak gol: DF 212/230 (92%)** — Agus (MUD DF) 124 gol, Bagas (GLD
  DF) 88; Bimo (kapten/FW, bintang cerita) 2 gol, Rian 14. Heuristik operan
  AI (`aiShootOrPass`) memilih rekan "paling bebas" = paling dekat gawang
  = DF. Narasi "duel dua bersaudara striker" tidak terjadi di lapangan.
- **Gradien kesulitan terbalik di AI-vs-AI**: Pro paling timpang untuk
  MUD (5/6 menang, selisih +13), Amateur 3/6. Kesulitan mengubah angka
  kedua tim secara simetris; tidak ada bukti Pro lebih sulit bagi tim
  pemain.

Perbaikan presisi (Developer memilih kombinasi; QA memberi target ukur,
bukan satu-satunya cara): (1) perbaiki dulu C1 — kiper yang benar menjaga
gawang akan memotong gol kickoff secara drastis; (2) lalu ukur ulang
dengan `sim-balance.mjs` (tersedia di `/tmp/qa-soccer/`): target
**<30% gol ≤3 dtk setelah kickoff, total gol 2–6 per pertandingan,
gol open play > 0, dan DF < 40% gol**; (3) bila masih degenerasi, setel
`config.js` — turunkan `oppRange` (tembak hanya dari dekat), naikkan
`keeperSave`, dan/atau kecualikan DF dari target operan "paling bebas"
saat FW/MF tersedia; (4) uji ulang 1 pertandingan browser per kesulitan.

#### M2 — Pass keyboard (K/X) diam-diam gagal bila tidak ada rekan dalam kerucut hadap
**Tingkat: Major.** Kontrol inti yang tercantum di README + title screen
kadang tidak berfungsi tanpa umpan balik apa pun.

Bukti live: K ditekan saat carrier menghadap ke arah tanpa rekan dalam
kerucut ±51° → `owner` tetap, `passTarget` null, bola tidak bergerak.
Dengan rekan di dalam kerucut, K bekerja (passTarget terisi, bola
meluncur). Klik mouse pass bekerja (aim mengikuti kursor).

Akar — `game/src/players.js:398` (di `updateControlled`): fallback
`nearestOutfield(state, p.team, p.x, p.y)` mengembalikan **carrier itu
sendiri** (jarak 0 ke posisinya sendiri), lalu `best.id !== p.id` gagal
→ tidak ada operan. (Perbandingan: operan AI di `aiShootOrPass`
secara eksplisit mengecualikan diri sendiri.)

Perbaikan presisi: fallback harus memilih rekan terdekat **selain
carrier** (parameter `excludeId`, atau filter `mate.id !== p.id`
seperti di AI pass).

### Minor

#### m1 — Tab/Q ganti pemain langsung dibatalkan auto-switch (~100 ms)
`game/src/main.js:178-181` memanggil `autoSwitch` tiap 0,5 dtk tanpa
perlindungan anti-flicker yang disyaratkan arsitektur (§4.4: jangan ganti
0,4 dtk setelah pergantian manual). Bukti live: trace Tab
`[3, 4, 4, 4, …]` — kontrol berpindah 4 → 3 lalu kembali ke 4 dalam
satu sampel 100 ms. Perbaikan: lewati `autoSwitch` selama 0,4–1,0 dtk
setelah Tab/Q manual (catat `lastManualSwitchT`).

#### m2 — Penalti sudden death berakhir sebelum tim tertinggal menendang
`game/src/match.js:408`: `if (t0 >= 3 && t1 >= 3)` memutuskan pemenang
pada selisih skor **tanpa mensyaratkan jumlah tendangan sama**. Bukti
live: shootout berakhir 4–3 setelah 7 tendangan — GLD tidak mendapat
tendangan ke-4 untuk menyamakan. Perbaikan: tambahkan syarat
`t0 === t1` pada cabang itu (cabang `t0 >= 4 && t1 >= 4` di bawahnya
menjadi penentu sudden death).

#### m3 — Kosmetik layout/HUD (DITUNDA ke putaran revisi karakter — jangan perbaiki sekarang)
- Papan iklan atas tengah ("KAMPUNG CUP 2026") tertutup sebagian panel
  scoreboard (terlihat di shot 1 & 2, juga pada 768×480).
- Titik-titik penonton di tribun terbaca seperti confetti saat diperkecil
  (sudah dicatat Developer §6; akan berubah bersama revisi karakter).
- Bola di dalam jaring pada shot 2 kecil dan sebagian tertutup mesh jaring.
- Ketiganya tidak memengaruhi gate; perbaiki bersama putaran revisi
  karakter agar tidak bentrok.

---

## 6. DAFTAR PERBAIKAN PRESISI (untuk Developer — urutan pengerjaan)

| # | Perbaikan | Lokasi | Uji ulang QA |
|---|---|---|---|
| 1 | Balik sisi kiper (data + lineX + towardMe + inMyBox + step-out + movingAtGoal) | `data.js:22,29`, `players.js:265,284,310-314`, `ball.js:112` | Tembakan paksa tepat sasaran TIDAK ditangkap kiper sendiri; tembakan keras → event `save` (parry) > 0; goal kick menaruh bola di gawang bertahan; posisi live Dedi x≈1176, Fajar x≈104 |
| 2 | Majukan jam idle-check selama pertandingan | `main.js:160,174`, `players.js:419` | L1: setelah input + 5 dtk lepas tangan, pemain kontrol bergerak (AI) |
| 3 | Retune loop kickoff (setelah #1): target <30% gol kickoff, 2–6 gol/pertandingan, gol open play > 0, DF < 40% gol | `config.js` (`oppRange`, `keeperSave`, dst.) + heuristik operan AI `players.js:aiShootOrPass` | `sim-balance.mjs` 18 pertandingan + 1 pertandingan browser per kesulitan |
| 4 | Fallback pass keyboard kecualikan carrier | `players.js:398` | K pass berhasil tanpa rekan dalam kerucut (oper ke rekan terdekat) |
| 5 | Anti-flicker auto-switch 0,4–1,0 dtk setelah Tab/Q | `main.js:178-181` | Tab: kontrol bertahan ≥0,5 dtk sebelum auto-switch mengambil alih |
| 6 | Sudden death penalti mensyaratkan tendangan sama | `match.js:408` | Skenario 4–3 (MUD 4, GLD 3 tendangan) → GLD tetap mendapat tendangan ke-4 |
| 7 | (Tahap 5, bukan Developer) README 3 badge live dari API kit soccer | `README.md` | Cek visual README setelah submit repo |

**Tidak ada perbaikan yang dilakukan QA pada game** (sesuai aturan: cacat
Critical/Major dilaporkan saja). Cacat Minor m3 sengaja tidak diperbaiki —
menunggu putaran revisi karakter sesuai instruksi koordinator.

---

## 7. RENCANA UJI ULANG (setelah perbaikan + putaran revisi karakter)

1. Ulangi §2.2 G5, G15–G17, G21–G22, G24, G26 (semua FAIL di atas) +
   sim-balance 18 pertandingan (target §6 butir 3).
2. Satu pertandingan browser penuh per kesulitan (skor + durasi + 0 error).
3. Regenerasi 4 screenshot (`take-shots.mjs`) + tinjau visual ulang —
   screenshot baru menjadi baseline pasca-revisi karakter.
4. Ulangi §2.5 (main.ts 2×, dossier, vendor, grep larangan).
5. Cek dengar audio di Chrome desktop (tidak terverifikasi headless).

---

## 8. KESIMPULAN

Game ini **lengkap di atas kertas dan di artefak**: pertandingan penuh
berakhir di semua kesulitan, semua layar (title → gol → half-time → ET →
penalti → full-time) tercapai dan teruji, screenshot deterministik dan
memenuhi semua gate, dossier byte-identik, 0 error, 0 request eksternal.
Namun **dua cacat Critical membalikkan mekanik inti saat dimainkan
manusia** — kiper menjaga gawang yang salah (dan menangkap tembakan tim
sendiri + goal kick teleport + parry mati), dan pemain kontrol membeku
setelah input pertama — ditambah satu cacat Major yang membuat
pertandingan menjadi loop kickoff-goal (230/230 gol ≤3 dtk setelah
kickoff; 0 gol open play). Ketiganya saling terkait (perbaikan kiper
akan mengubah keseimbangan secara besar), sehingga perbaikan harus
dilakukan sebagai satu putaran lalu diuji ulang penuh — bukan tambal
satu-per-satu. **VONIS: NO-GO.** Setelah butir 1–6 di §6 diperbaiki dan
lolos uji ulang §7, game ini layak GO ke Tahap 5.

---

*Ditulis oleh Tahap 4 — QA Auditor, 2026-12-08 ~07:00 WIB. Metode, bukti,
dan angka di atas direproduksi dari pengujian independen atas build yang
diserahkan; harness arsip di `/tmp/qa-soccer/`.*
