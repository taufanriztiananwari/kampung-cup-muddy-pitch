# 02 — ARSITEKTUR ARCHITECT (Tahap 2 dari 5)
## Bounty make.fun: "Make the best soccer game"

| Item | Isi |
|---|---|
| Bounty | Make the best soccer game |
| Slug | `best-soccer-game-20261207-1600` |
| Dokumen ini | Tahap 2 — RANCANGAN & PSEUDOCODE ONLY. Bukan kode lengkap. |
| Ditulis | 2026-12-08 ~06:00 WIB (sisa waktu ke deadline 23:00 WIB: ~17 jam) |
| Acuan utama | `01-spesifikasi-analyst.md` (Tahap 1) + verifikasi kit lokal (§1 dokumen ini) |
| Judul game | **KAMPUNG CUP — Underdogs of the Muddy Pitch** |

---

## 0. Ringkasan eksekutif

| Item | Nilai |
|---|---|
| Judul game | **KAMPUNG CUP — Underdogs of the Muddy Pitch** |
| Premis | Final Kampung Cup senja hari di lapangan desa yang becek: Muddy Boots FC (underdog oranye, tidak pernah juara) vs Golden Eagles FC (juara bertahan navy/emas, tak terkalahkan 7 tahun). Twist: striker bintang Eagles, Rian, adalah adik kandung kapten Muddy Boots, Bimo. |
| Genre / teknologi | Arcade soccer 5v5 top-down, kamera tetap 1280×720, HTML + CSS + vanilla JS (ES modules), Canvas 2D prosedural, audio disintesis Web Audio API. Nol network, nol dependensi, nol build step. |
| Pertandingan | 2 babak × 60 detik nyata (jam 00:00→90:00), half-time, golden-goal extra time (P1), adu penalti 3 tendangan (P2), layar full-time + statistik + Play Again. |
| Kontrol | WASD/panah gerak, Space/J shoot (charge), K/X pass, klik mouse pass/shoot, Shift sprint, Tab/Q ganti pemain, P/Esc pause, M mute, Enter mulai. |
| Screenshot | 4 buah, 1280×720 JPEG, staged deterministik via `?shot=1..4&seed=7` (pola starter). |
| Entry program | `main.ts` (Node 22, stdlib saja): salin `game/` + `screenshots/` ke `/output`, tulis `dossier.json` via `buildDossier` dari `vendor/makefun-game.ts` (disalin tanpa diubah). |
| Deadline | **Selasa, 8 Des 2026, 23:00 WIB** (2026-12-08T16:00:00Z). Biaya masuk **$0**. Hadiah $100 USDC / 50 tempat. |

**Prinsip desain utama — screenshot-first.** Judge HANYA melihat 1 contact sheet
screenshot + outline source (RULES.txt program/v1). Jadi keenam elemen wajib
(lapangan, dua gawang, dua tim, bola, scoreboard, clock) harus TERLIHAT dalam
SATU frame shot #1, dan pertandingan yang bisa berakhir harus terbukti lewat
shot #4 (layar full-time). Game harus benar-benar bisa dimainkan sampai tamat
(finalist review top 3 dimainkan manusia), tapi yang memenangkan pairwise
adalah gambar + outline.

---

## 1. HASIL VERIFIKASI KIT LOKAL — R6/R7 TERJAWAB

Tahap ini **tidak mengunduh kit soccer** (larangan tugas). Yang diverifikasi
dari file lokal di workspace:

### 1.1 Vendor — R7: TERSELESAIKAN ✅

| Kit lokal | `vendor/makefun-game.ts` |
|---|---|
| Point-and-Click (`~/workspace/makefun-point-and-click/kit/best-point-and-click-game-20261206-2000-kit/starter/vendor/`) | 56.282 byte, sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` |
| Space Exploration (`~/workspace/makefun-space-exploration/kit/best-space-exploration-game-20261204-1200-kit/starter/vendor/`) | 56.282 byte, sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` |

**Kedua salinan byte-identik.** R7 tertutup: Developer menyalin dari salah
satu kit lokal (pilih yang point-and-click — yang paling baru), TANPA diubah,
dan QA memverifikasi sha256 `dc671875…` setelah salin. API yang dipakai
`main.ts`: `buildDossier(dir, caps)`, `DossierError`, tipe `DossierCaps`
(`text_max_bytes`, `screenshots {max, max_bytes}`, `game_max_files`,
`game_max_bytes`, `game_path_max_bytes`) — terverifikasi dari source vendor
(baris 169–175, 1081).

### 1.2 Gate & dossier — dari RULES.txt kit Space (program/v1, dibaca penuh)

Semua angka gate di bawah adalah aturan keluarga program/v1 yang sama; kit
soccer memakai keluarga yang sama (slug berbeda, aturan program sama):

| # | Gate | Angka persis |
|---|---|---|
| G1 | `game/` | maks **993** file+direktori, **48 MiB**, tiap path ≤ **1000 byte UTF-8**, `index.html` ≤ **1 MiB** |
| G2 | Referensi nol-network | semua `<script src>`, `<link href>`, import, media `src` harus `data:` URI atau file di dalam `game/`; dibaca sebagai AST, bukan text-matching |
| G3 | Screenshot | **3–4** buah, tiap file ≤ **256 KiB**, PNG/JPEG utuh, sisi panjang ≤ **1280 px**, sisi pendek ≥ **480 px**, nama `[A-Za-z0-9._-]` |
| G4 | `dossier.json` | byte-for-byte hasil `buildDossier`, ≤ **1,5 MiB**; teks source dibatasi **163.840 byte (160 KiB)** |
| G5 | `main.ts` | Node 22 stdlib saja; **dua run harus menulis byte yang sama**; batas **10 detik / 1 CPU / 1024 MB**; repo read-only di `/bot`, `/output` kosong & writable; `MAKEFUN_OUTPUT_DIR` di luar grader |
| G6 | `js_parses` | semua `.js`/`.mjs` + inline module script harus parse sebagai ES module — **ditampilkan, tidak menentukan validitas** (passes always), tapi tetap tulis ES module yang valid |
| G7 | Judge view | **1.536 token** per entri; contact sheet cover di dalam **768×480**, sisanya sel kecil di bawah; outline = path + ukuran + deklarasi pertama tiap file |
| G8 | Hosting top-10 | CSP memblokir `eval`/`new Function`; skrip hanya dari situs sendiri (inline atau `blob:`, **jangan pernah skrip `data:`**); tidak boleh service worker atau cookie; cap situs 1000 file / 60 MiB / path ≤240 byte |
| G9 | `/output` keseluruhan | maks **1000 entri, 64 MiB** (game/ + screenshots/ + dossier.json berbagi cap ini) |

### 1.3 Kriteria judge — ADAPTASI SOCCER (R6: sebagian terverifikasi, sebagian asumsi)

Teks kriteria judge soccer **belum dibaca** (ada di kit soccer yang tidak
diunduh). Yang terverifikasi: (a) brief halaman bounty — juri membandingkan
dua-dua lewat screenshot + outline source, dan game harus menunjukkan pitch,
two goals, two teams, ball, scoreboard, clock, dan match that can end;
(b) struktur lima kriteria program/v1 dari RULES.txt Space — struktur ini
stabil lintas bounty (Space vs Point-and-Click identik strukturnya, hanya
butir pertama yang diganti tema). Maka kriteria soccer diasumsikan analog,
dengan butir 1 diganti dari brief:

1. **Complete soccer game, shown in screenshots**: a pitch, two goals, two
   teams, a ball, a scoreboard, a clock, and a match that can end. *"An entry
   that is not a playable game loses to one that is."*
2. **Fun and depth**: AI teammates/opponents that make every attack a
   decision, ball physics you can feel, and a match tense to the final minute.
3. **Feel and polish**: shots that land, goals that explode (cheer, confetti,
   screen shake), and smooth transitions.
4. **Look and originality**: a pitch that reads as a place in one frame, two
   teams easy to tell apart, and an interface that fits the fiction. Copying
   a commercial game (FIFA/EA FC, eFootball, …) loses to an original one.
5. **Structure**: source split into files with one clear job each, named for
   what they do.

**Yang wajib dicek ulang begitu kit soccer tersedia (Tahap 5 / koordinator):**
teks verbatim kriteria judge, `competition.yaml` (slug, jam buka, hadiah),
`kit.json` (hash vendor — harus tetap `dc671875…`; bila berbeda, ganti vendor
dan ulangi `main.ts`), dan apakah ada aturan tambahan yang spesifik-soccer.
Bila ada yang bertentangan dengan dokumen ini, **ikuti kit**.

### 1.4 Pola proyek sebelumnya yang dipakai ulang (terverifikasi)

- `main.ts` point-and-click: pola kanonis (cpSync `game/` + `screenshots/` →
  `out/`, `buildDossier`, helper `collectRefusals` yang mencetak SEMUA refusal
  ke stderr + exit 1). Space `main.ts` berbeda hanya di komentar/nama game —
  perilakunya sama. **Developer menulis `main.ts` BARU dengan kata-katanya
  sendiri mengikuti perilaku ini — JANGAN copy-paste file starter/main.ts
  proyek lama** (transcript gate: baris yang disalin dari file yang dibaca
  dihitung bukan authored; satu-satunya salinan byte-for-byte yang diizinkan
  adalah `vendor/makefun-game.ts` dan LICENSE).
- `serve.ts`: server statis stdlib, port 8080, menolak path di luar `game/`,
  MIME per ekstensi. Tulis ulang dengan kata sendiri.
- `take-shots.mjs`: playwright-core + Chromium headless
  (`~/.cache/ms-playwright`, chromium-1255 — sudah terbukti di VM), viewport
  1280×720, `deviceScaleFactor=1`, tunggu `window.__shotReady === true`,
  JPEG quality 82, tulis ke `screenshots/<nama>`.
- `shots.json`: array `{name, query}` — query `?shot=<nama>&seed=7`.
- `game/src/shots.js` point-and-click: pola staging — `isShotMode()`,
  `shotSeed()`, `stageShot(name, world)` membangun state eksplisit, render
  dua kali, bekukan animasi ambient, lalu `window.__shotReady = true`.
- Node di VM: **v24.22.1** (memenuhi syarat Node 22.18+). Grader memakai
  Node 22 — `main.ts` hanya boleh memakai API stdlib yang ada di Node 22,
  dan sintaks TS harus *erasable* (tanpa enum/namespace/parameter properties)
  agar `node main.ts` jalan apa adanya di Node 22.18+.

---

## 2. STRUKTUR FILE PROYEK

```
<repo>/                                   ← repo GitHub publik BARU (dibuat setelah 2026-12-07 23:00 WIB)
├── main.ts                               # [WAJIB] entrypoint grader; Node 22 stdlib saja (§5)
├── serve.ts                              # server statis lokal dev/playtest, port 8080 (bukan deliverable grader)
├── take-shots.mjs                        # ambil 4 screenshot via ?shot=N (Playwright, §6)
├── shots.json                            # definisi 4 shot: nama file + query (§6)
├── LICENSE                               # MIT (dari kit lokal, SPDX MIT)
├── README.md                             # + 3 badge live make.fun (ambil dari requirements API soccer, Tahap 5)
├── .gitignore                            # out/, node_modules/, .DS_Store — JANGAN ignore vendor/
├── .makefun/
│   └── owner.json                        # {"wallet": "2fdEvMjtH2VqeBfw9jbgcbV3YC82TvT44DEVKmhP9nvN"}
├── vendor/
│   └── makefun-game.ts                   # [WAJIB] salinan kit lokal TANPA DIUBAH (sha256 dc671875…)
├── game/                                 # [WAJIB] game statis, zero-dependency
│   ├── index.html                        # ≤1 MiB (target ~3 KiB); <canvas> + <script type="module" src="./src/main.js">
│   └── src/
│       ├── main.js                       # boot, game loop fixed-step, state machine layar, wiring modul, mode ?shot=
│       ├── config.js                     # SEMUA konstanta: ukuran lapangan, kecepatan, balance, kesulitan, palet
│       ├── random.js                     # mulberry32 seeded RNG — SATU-SATUNYA sumber acak gameplay
│       ├── data.js                       # data konten: tim, pemain (nama+nomor+posisi), komentar, teks iklan, dialog layar
│       ├── state.js                      # MatchState: layar, skor, jam, penguasaan, statistik, flags
│       ├── pitch.js                      # gambar lapangan, gawang+jaring, tribun, lampu sorot, lumpur, genangan
│       ├── players.js                    # gambar pemain + AI rekan/lawan + kiper + pergantian pemain aktif
│       ├── ball.js                       # fisika bola, possession/dribbling, pantul tiang, deteksi gol
│       ├── match.js                      # jam, babak, skor, restart (throw-in/corner/goal kick), ET, penalti
│       ├── input.js                      # keyboard + mouse, edge-trigger, aim kursor
│       ├── audio.js                      # WebAudio: 11 SFX + musik chiptune + mute (§7)
│       ├── ui.js                         # HUD (scoreboard+clock), banner, layar title/pause/half-time/full-time, event feed
│       ├── effects.js                    # partikel: confetti, screen shake, jejak bola, lumpur, penonton melompat
│       └── shots.js                      # staging screenshot deterministik (§6)
├── screenshots/                          # [WAJIB] 4 screenshot ASLI dari game yang berjalan
│   ├── 1-kickoff.jpg                     # ★ COVER — kickoff, semua 6 elemen wajib
│   ├── 2-goal.jpg                        # momen gol 2–1 menit 67
│   ├── 3-title.jpg                       # title screen
│   └── 4-fulltime.jpg                    # layar full-time, Muddy Boots juara
└── transcripts/                          # diisi harness/bundle saat submit (Tahap 5; JANGAN ditulis manual)
```

**Anggaran ukuran (target internal, jauh di bawah gate):** game/ ≤ 16 file,
total ≤ 600 KiB; total teks source **≤120 KiB** (di bawah cap dossier 160 KiB
— bila terlampaui, `buildDossier` memotong file pertama yang tidak muat dan
outline judge kehilangan file itu); tiap screenshot ≤200 KiB (cap 256 KiB);
`index.html` ~3 KiB. Jaga `data.js` tetap ramping (teks komentar singkat)
dan jangan menaruh komentar panjang di file source.

**Penamaan untuk outline judge:** file satu tugas dengan nama kata kerja/benda
(`match.js`, `ball.js`, `players.js`, `shots.js`); fungsi dengan nama yang
menjelaskan (`checkGoal`, `startGoldenGoal`, `applyFriction`, `bounceOffPost`,
`switchToNearestTeammate`, `stageShot`). Outline hanya menampilkan deklarasi
pertama tiap file — **letakkan fungsi terpenting di ATAS tiap file**, sebelum
helper kecil. Komentar kode dalam Bahasa Inggris (source dibaca juri AI);
dokumen & README boleh Indonesia + Inggris.

---

## 3. ARSITEKTUR GAME

### 3.1 Modul & tanggung jawab

| Modul | Tanggung jawab | Bergantung pada |
|---|---|---|
| `config.js` | Semua angka tuning di SATU tempat (lapangan, kecepatan, gesekan, kesulitan, palet, durasi). Tanpa logika. | — |
| `random.js` | `mulberry32(seed)` + helper `range/pick/chance`. Satu-satunya sumber acak. | — |
| `data.js` | Data murni: 2 tim × 5 pemain (nama, nomor, peran, posisi kickoff), teks iklan tribun, baris komentar, teks How to Play, nama pencetak gol. | config |
| `state.js` | `freshMatchState()` + `freshShotState()`; satu objek state yang serializable: layar, fase, skor, jam, penguasaan bola, statistik, pemain, bola, efek, feed. | data, config |
| `main.js` | Boot (baca `?shot=`/`?seed=`), game loop fixed-step, state machine layar, wiring input→update→render, freeze untuk shot mode. | semua |
| `pitch.js` | Gambar SEMUA yang statis per frame: rumput stripes, garis, lumpur, genangan, gawang + jaring + tiang, bendera sudut, tribun + penonton + bunting + papan iklan, glow lampu sorot. Pre-render lapisan statis ke offscreen canvas sekali per resize/shot (murah). | config, state (crowd excitement) |
| `players.js` | Gambar pemain (lingkaran + nomor + arah hadap + cincin emas pemain aktif); gerak pemain aktif dari input; AI rekan/lawan; kiper; tekel; pergantian pemain aktif. | state, ball, config, random |
| `ball.js` | Integrasi fisika bola (kecepatan, gesekan rumput/lumpur, pantul tiang, stop threshold), possession & dribbling, operan, tembakan charge, deteksi gol. | state, config, random |
| `match.js` | Jam pertandingan, pergantian babak, skor, restart (throw-in/corner/goal kick/drop ball), golden goal, adu penalti, kondisi akhir, statistik (shots, possession, scorers). | state, ball, players |
| `input.js` | Keyboard state (down/pressed/released), mouse (posisi, klik kiri/kanan, gerakan terakhir), mapping aksi (shoot/pass/sprint/switch/pause/mute). | — |
| `audio.js` | AudioContext (dibuat/resume saat interaksi pertama), master/music/sfx gain, 11 SFX + musik (§7), mute persisten (try/catch localStorage). | config |
| `ui.js` | DOM overlay: HUD scoreboard+clock (font BESAR), stamina bar, event feed, banner GOAL!/kickoff, layar title/pause/half-time/full-time/penalti, panel How to Play, tombol. | state, data |
| `effects.js` | Pool partikel tetap (<200): confetti, jejak bola, cipratan lumpur, screen shake (offset kamera), penonton melompat, flash banner. | state, random |
| `shots.js` | `isShotMode()`, `shotSeed()`, `stageShot(name)` — bangun 4 state eksplisit (§6), render 2 frame, set `window.__shotReady`. | semua |

**Urutan pengerjaan Tahap 3 (estimasi ±4 jam, slot 07:30–12:00 WIB):**

| # | Modul | Est. | Dep. |
|---|---|---|---|
| 1 | `config.js`, `random.js`, `data.js`, `state.js` | 30 mnt | — |
| 2 | `pitch.js` + `index.html` + `main.js` (loop + title screen kosong) | 40 mnt | 1 |
| 3 | `ball.js` + `players.js` (gerak + AI dasar + kiper) | 60 mnt | 2 |
| 4 | `match.js` (jam, gol, restart, babak, akhir) + `ui.js` (HUD + banner + layar akhir) | 50 mnt | 3 |
| 5 | `input.js` (charge shoot, pass, switch, mouse aim) + `effects.js` | 30 mnt | 3 |
| 6 | `audio.js` (11 SFX + musik) | 25 mnt | 2 |
| 7 | `shots.js` + `shots.json` + `main.ts` + `serve.ts` + `take-shots.mjs` | 30 mnt | 4–6 |
| 8 | Playtest penuh + tune kesulitan + screenshot | 45 mnt | 7 |

**Keputusan scope bila waktu mepet (urutan potong, mengikat):** (1) adu
penalti P2 → fallback hasil seri yang sah (layar draw, §3.3); (2) hujan
rintik (D12) dan save skor terbaik (D11) — keduanya P3, potong dulu;
(3) musik per-layar jadi satu loop saja; (4) partikel lumpur dikurangi.
**TIDAK BOLEH dipotong:** M1–M18 spek (lapangan, 2 tim, bola, HUD, kontrol,
AI, fisika, gol, restart, akhir pertandingan, title, audio, offline,
`main.ts`, vendor, 4 screenshot, mode `?shot=`), golden-goal P1 (bila P2
dipotong, P1 tetap wajib — seri tanpa ET terasa belum selesai).

### 3.2 Alur data antar modul (per frame)

```
input.js ──keyboard/mouse──▶ main.js (fixed-step loop, DT=1/60)
                                   │
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
        players.js           ball.js              match.js
   (gerak aktif + AI,    (fisika, dribbling,   (jam, skor, fase,
    tekel, kiper,         possession, gol)      restart, ET, penalti)
    switch pemain)              │                    │
              └──────── state.js (MatchState — SATU sumber kebenaran)
                                   │
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
         pitch.js            ui.js (DOM)          effects.js
   (canvas: lapangan,     (HUD, banner, layar,   (partikel, shake,
    pemain, bola,          feed, tombol)          confetti, crowd)
    tribun, efek)
                                   │
                              audio.js (event → SFX/musik)
```

**Aturan alur data (mengikat):**
- Semua modul membaca/menulis HANYA lewat objek `MatchState` dari `state.js`
  (tidak ada variabel global tersebar). `main.js` memegang satu instance.
- Urutan update per step (DT): `input.poll()` → `players.update(dt)` →
  `ball.update(dt)` → `match.update(dt)` → `effects.update(dt)` →
  `audio.update(dt)` (crowd ambience mengikuti jarak bola ke gawang).
- Render per rAF: `pitch.render(state)` (canvas) → `ui.render(state)` (DOM,
  hanya ubah node yang berubah — skor/jam/feed) → `effects.render(state)`.
- Event antar modul lewat antrean sederhana di state: `state.events.push
  ({type:'goal'|'whistle'|'save'|'tackle'|'kick'|'pass', ...})`; `main.js`
  mengosongkannya tiap frame dan memanggil `audio` + `effects` + `ui`
  yang sesuai. Tidak ada import silang `audio` dari `ball.js` dsb.

### 3.3 State machine pertandingan

```
TITLE ──Enter/klik Start──▶ COUNTDOWN ("KICK-OFF!", 3-2-1, ~1.2 dtk)
                                │
                                ▼
              ┌───────────▶ PLAY (bola hidup, jam jalan) ◀───────────┐
              │                 │  gol sah                          │
              │                 ▼                                   │
              │            GOAL (banner 1.5 dtk, confetti, sorak)   │
              │                 │  kickoff ulang (tim kebobolan)    │
              │                 └───────────────────────────────────┘
              │                 │  bola keluar
              │                 ▼
              │            RESTART (throw-in / corner / goal kick:
              │              banner kecil 0.8 dtk, bola ditempatkan,
              │              lalu kembali ke PLAY)
              │                 │
              │                 ▼ (jam babak 1 habis, 60 dtk nyata)
              │            HALF-TIME (peluit 2×, skor babak 1,
              │              tombol "Start 2nd Half" / auto 5 dtk)
              │                 │
              │                 ▼ COUNTDOWN ──▶ PLAY (babak 2)
              │                                   │
              │                    jam babak 2 habis
              │                                   ▼
              │              FULL-TIME? ── skor beda ──▶ ENDING
              │                    │                     (menang/kalah,
              │                    │                      statistik,
              │                    │                      Play Again)
              │                    │ seri
              │                    ▼
              │              EXTRA-TIME (P1, golden goal, 30 dtk nyata,
              │                    banner "NEXT GOAL WINS", jam ET)
              │                    │ gol ──▶ ENDING (golden-goal winner)
              │                    │ masih seri
              │                    ▼
              │              PENALTY (P2, 3 tendangan tiap tim,
              │                    aim + power bar, kiper AI menebak)
              │                    │ ──▶ ENDING (pemenang penalti)
              │                    │ (fallback bila P2 dipotong:
              │                    │  ENDING seri — "The Cup is shared")
              │
              └──── PAUSED (P/Esc dari PLAY/GOAL/RESTART/ET — overlay:
                           Resume / Restart / Quit to Title / Mute)
```

**Detail fase:**
- `TITLE`: latar lapangan senja + pemain idle + penonton; musik title;
  pilih kesulitan (default Semi-Pro); tombol Start Match; panel How to Play.
- `COUNTDOWN`: formasi kedua tim di posisi kickoff; bola di titik tengah;
  teks 3-2-1 + beep; input diabaikan kecuali pause.
- `PLAY`: satu-satunya fase di mana jam berjalan dan input pemain aktif.
- `GOAL`: jam BERHENTI (freeze 1.5 dtk); banner + confetti + shake + sorak;
  lalu kickoff ulang otomatis (tim kebobolan kickoff, formasi reset).
- `RESTART`: jam BERHENTI selama 0.8 dtk (banner kecil + bola ditempatkan);
  lalu PLAY. Timeout paksa: restart apa pun tidak boleh menggantung —
  bila 3 detik setelah restart bola belum disentuh, wasit "drop ball" ke
  pemain terdekat (anti-macet, risiko R2).
- `HALF-TIME`: jam berhenti; skor + statistik babak 1; lanjut otomatis 5 dtk
  atau tombol.
- `EXTRA-TIME`: seperti PLAY tapi banner golden-goal permanen di HUD
  ("GOLDEN GOAL — NEXT GOAL WINS"); jam ET 90:00→112:30; peluit akhir bila
  habis tanpa gol → PENALTY.
- `PENALTY`: mode khusus — layar penalti (bukan lapangan penuh): gawang
  besar di tengah, penendang, power bar berosilasi, aim dengan mouse/panah;
  Space = tendang; kiper AI menebak zona (kiri/tengah/kanan + tinggi);
  3 tendangan tiap tim bergantian, sudden death bila masih seri; skor penalti
  tampil (`PEN 2 — 2`).
- `ENDING`: peluit 3×; panel hasil (menang/seri/kalah + trofi/confetti bila
  menang) + statistik (skor, pencetak gol, shots, possession %) + tombol
  Play Again / Change Difficulty / Back to Title.
- `PAUSED`: overlay gelap; game loop berhenti (jam & fisika freeze); musik
  dipelankan; Resume / Restart Match / Quit to Title / Mute / How to Play.

### 3.4 Game loop (fixed timestep — pola starter)

```
DT = 1/60; accumulator = 0; last = performance.now()
frame(now):
  requestAnimationFrame(frame)
  accumulator += min((now - last)/1000, 0.25); last = now   // clamp 0.25 s (tab switch)
  while accumulator >= DT:
    step(DT); accumulator -= DT
  render()
// step(dt): input.poll → players.update → ball.update → match.update
//            → effects.update → audio.update → drainEvents()
// render(): pitch.render + ui.render (DOM diff) + effects.render
// Di mode ?shot=: JANGAN jalankan loop — stageShot() render 2 frame lalu stop
//   (lihat §6). performance.now() hanya untuk pacing render, TIDAK untuk sim.
```

---

## 4. DETAIL TEKNIS KUNCI

### 4.1 Geometri lapangan & koordinat (piksel, stage logis 1280×720)

Canvas logis **1280×720**, DPR-aware (`canvas.width = 1280*dpr`, ctx
`scale(dpr,dpr)`). Kamera TETAP — seluruh lapangan terlihat sekaligus
(kritis untuk screenshot). Koordinat Y ke bawah; X=90 gawang kiri (gawang
LAWAN — tempat pemain mencetak gol), X=1190 gawang kanan (gawang pemain).

```
PITCH = { x: 90, y: 100, w: 1100, h: 520 }     // touchline
CENTER = (640, 360)
GOAL_MOUTH = { y0: 300, y1: 420 }              // tinggi mulut gawang 120 px
GOAL_DEPTH = 30                                // jaring menjorok keluar lapangan
POSTS: kiri (90,300) & (90,420); kanan (1190,300) & (1190,420); r = 5
PENALTY_BOX: dalam 150 px dari garis gawang, lebar 280 (y 220..500)
GOAL_AREA:   dalam 70 px, lebar 160 (y 280..440)
PENALTY_SPOT: 105 px dari garis gawang (kiri x=195, kanan x=1085), y=360
CENTRE_CIRCLE: r = 75; CENTRE_SPOT (640,360)
CORNER_ARC: r = 12 di keempat sudut lapangan
STANDS: tribun atas y 0..88, tribun bawah y 632..720 (di luar PITCH);
  papan iklan di y 92..99 dan y 621..628 (strip di tepi lapangan)
FLOODLIGHTS: 4 menara di sudut luar (60,60), (1220,60), (60,660), (1220,660)
MUD PATCHES (tetap, seeded): 3 bercak elips di tengah + 1 di tiap kotak penalti
PUDDLE: 1 genangan elips di (640,360) r~55 (reflektif, gesekan lebih tinggi)
```

**Formasi kickoff (posisi awal, tim kiri = Muddy Boots menyerang ke kiri):**

| Peran | Muddy Boots (kiri, x) | Golden Eagles (kanan, x) | y |
|---|---|---|---|
| GK | 115 | 1165 | 360 |
| DF | 330 | 950 | 360 |
| MF1 | 480 | 800 | 250 |
| MF2 | 480 | 800 | 470 |
| FW | 600 | 680 | 360 |

Kickoff: FW tim kickoff di (615,360), bola di (640,360). Tim kebobolan
kickoff setelah gol; babak 2: Muddy Boots kickoff bila babak 1 Eagles,
dan sebaliknya (bergantian). **Catatan arah:** Muddy Boots menyerang gawang
kiri sepanjang pertandingan (tanpa ganti sisi di babak 2 — arcade, lebih
mudah dibaca; sebutkan di How to Play).

### 4.2 Ukuran & kecepatan

| Entitas | Ukuran | Kecepatan / parameter |
|---|---|---|
| Pemain lapangan | radius **13 px** (lingkaran + nomor di dalam) | jalan **175 px/s**; sprint **265 px/s**; dribbling ×0.90 |
| Kiper | radius **14 px** | gerak garis **200 px/s**; dive **430 px/s** |
| Bola | radius **7 px** (+ bayangan elips) | lihat §4.3 |
| Tiang gawang | radius **5 px** (lingkaran pemantul) | — |
| Stamina | bar 100 | sprint drain **30/dtk**; regen **18/dtk** (tidak sprint); sprint butuh stamina >10 |
| Charge shoot | tahan Space maks **0.9 dtk** → power 0..1 | kecepatan 480 + 420×power px/s; error sudut ±(2° + 10°×power²) via rng |
| Pass | — | kecepatan **400 px/s**; target rekan terdekat dalam kerucut 50° dari arah hadap/kursor; bola melambat di kaki penerima (speed ×0.25 saat tiba) |
| Tackle | jangkauan **26 px** dari pembawa bola | cooldown per kesulitan (§4.5); sukses → bola lepas dengan kecepatan 180 px/s menjauhi penekel |

### 4.3 Fisika bola (`ball.js`)

```
Ball = { x, y, vx, vy, z (0 = tanah, >0 = melambung), vz, owner: playerId|null,
         lastTouch: teamId|null, spin: 0 }

// per step(dt), bila tidak dimiliki:
vx, vy *= exp(-k*dt) dengan k = 0.9/dtk di rumput, 1.6/dtk di lumpur/genangan
  — ekuivalen: decel ~260 px/s² rumput, ~420 px/s² lumpur (pakai exp agar
  frame-rate independent; TUNING di config.js sebagai FRICTION_GRASS=0.9,
  FRICTION_MUD=1.6)
x += vx*dt; y += vy*dt
bila speed < 8 px/s → vx = vy = 0 (bola berhenti)
z: tendangan keras (power > 0.7) → z naik (vz awal 90), gravitasi 260 px/s²,
  bayangan mengecil & bola mengecil visual saat z naik; z=0 saat mendarat.
  Bola di udara TIDAK bisa dimiliki/ditekel (hanya kiper bisa menangkap
  bila z < 20 saat melewati garis gawang).

// Pantul tiang (posts = lingkaran r=5):
untuk tiap tiang: d = dist(bola, tiang); bila d < 7+5:
  normal = (bola - tiang)/d; pantulkan velocity terhadap normal (restitusi 0.65);
  dorong bola keluar; SFX bounce; partikel spark.

// Possession (bola "dimiliki"):
bila bola bebas (owner null), speed < 300, dan ada pemain dalam 18 px:
  owner = pemain itu; lastTouch = timnya; bola menempel 16 px di depan
  arah hadap pemain (dribbling).
  Bila dua pemain berebut (satu tiap tim dalam 18 px): pemilik = yang
  lebih dekat; bila jarak selisih < 2 px → bola lepas (loose, kecepatan 60).
  Pemain yang MEMILIKI bola tidak bisa ditekel dari depan dalam 0.25 dtk
  setelah menerima (grace period, anti-frustrasi).

// Dribbling: bola mengikuti carrier: pos = carrier.pos + facing*16;
//   carrier speed ×0.90; bila carrier sprint di lumpur → partikel lumpur.
// Shoot/pass: owner = null; bola diberi velocity; lastTouch = tim penendang;
//   cooldown tendang 0.35 dtk per pemain.

// Bola keluar lapangan (cek tiap step, saat owner null):
//   y < PITCH.y atau y > PITCH.y+PITCH.h → touchline → THROW-IN (§4.6)
//   x < PITCH.x atau x > PITCH.x+PITCH.w:
//     bila di antara tiang (y dalam 300..420) dan melewati garis PENUH
//     (pusat bola melewati garis + radius) → GOAL (§4.6)
//     bila di luar tiang → goal line keluar → CORNER / GOAL KICK (§4.6)
```

### 4.4 Pergantian pemain aktif (`players.js`)

```
controlled: playerId (tim Muddy Boots saja — pemain HANYA mengontrol timnya)

// Otomatis (setiap kali possession berubah & tiap 0.5 dtk saat bola bebas):
//   bila tim pemain MENGUASAI bola (owner di tim pemain):
//     controlled = rekan terdekat bola (kecuali kiper, kecuali sudah controlled)
//   bila tim pemain TIDAK menguasai bola:
//     controlled = pemain lapangan terdekat bola (bukan kiper)
//   bila bola bebas: controlled = pemain lapangan terdekat bola.
//   JANGAN ganti controlled di tengah charge-shoot atau 0.4 dtk setelah
//   pergantian manual (anti-flicker).

// Manual: Tab / Q → controlled = pemain lapangan berikutnya (urut jarak ke
//   bola, siklik, lewati kiper). Cincin emas berdenyut + panah kecil di atas
//   pemain controlled; pemain AI lain tanpa cincin.
//   Kiper TIDAK PERNAH bisa dikontrol manual (selalu AI penuh).
```

### 4.5 Logika AI (`players.js`)

**Satu sumber angka:** semua parameter AI tinggal di `config.js` sebagai
`DIFFICULTY = { amateur, semiPro, pro }` — Developer/QA hanya menyetel di
sana (risiko R1). Keputusan AI dievaluasi tiap **0.12 dtk** per pemain
(stagger: pemain ke-i dievaluasi pada frame `i mod 7` — murah), memakai
`rng` seeded (bukan `Math.random()`).

| Parameter | Amateur | Semi-Pro (default) | Pro |
|---|---|---|---|
| AI speed multiplier | 0.80 | 1.00 | 1.15 |
| Reaction delay (s) | 0.45 | 0.25 | 0.12 |
| Tackle cooldown (s) | 2.0 | 1.2 | 0.7 |
| Tackle success (depan / samping) | 35% / 20% | 55% / 35% | 70% / 50% |
| Keeper save radius (px) | 55 | 70 | 85 |
| Keeper catch threshold (px/s) | 320 | 400 | 480 |
| Opp shot error | ±9° | ±6° | ±3.5° |
| Opp shoot range (px dari gawang) | 260 | 300 | 340 |
| Opp pass frequency | rendah | sedang | tinggi |

**Peran & home position (formasi 1-2-1):** tiap pemain punya `home` (lihat
§4.1) dan `role`: GK / DF / MF / FW. Perilaku per keadaan bola:

```
AI per pemain (bila bukan controlled dan bukan kiper):
  bila timku punya bola:
    bila aku carrier:
      d = jarak ke gawang lawan; bila d < shootRange dan sudut ke gawang
        terbuka (tidak ada bek lawan dalam kerucut 25°) → SHOOT
        (power 0.6 + 0.4*rng, arah ke sudut jauh gawang)
      bila ada lawan dalam 30 px di depanku → PASS ke rekan paling bebas
        (skor: jarak ke gawang lawan − 2× jarak lawan terdekat ke rekan)
      bila tidak: DRIBBLE ke gawang (arah = gawang lawan, hindari lawan
        terdekat dengan sidestep bila jarak < 40 px)
    bila bukan carrier:
      lari ke posisi support: home + offset ke ruang kosong
      (arah menjauhi bek lawan terdekat, tetap di sisi bola, jaga jarak
      120–200 px dari carrier); FW menusuk ke kotak bila carrier dekat
      gawang (x < 350).
  bila lawan punya bola:
    pemain terdekat carrier → PRESS: lari ke titik 10 px di depan carrier
      (goal-side), bila jarak < 26 px dan cooldown habis → TACKLE
      (sukses sesuai tabel; gagal → stagger 0.4 dtk, tidak bisa tekel lagi)
    pemain lain → MARK: jaga posisi antara lawan terdekat & gawang sendiri
      (goal-side, jarak 60 px dari lawan), atau kembali ke home bila bola jauh.
  bila bola bebas (loose):
    pemain terdekat tiap tim → CHASE bola (lari ke titik prediksi
    bola + velocity×0.3 dtk); yang lain kembali ke home.
  bila tidak ada aksi (bola jauh > 400 px): RETURN ke home (lari 0.8× speed).
  Semua gerakan memakai steering sederhana: arah = normalize(target − pos),
  kecepatan = speed × difficulty, tanpa pathfinding (lapangan terbuka).
```

**Kiper AI (kedua tim, selalu AI):**
```
posisi dasar: di garis gawang sendiri + 14 px ke dalam lapangan,
  y = clamp(360 + (ballY − 360) × 0.45, 310, 410) — mengikuti bola,
  tetap di dalam mulut gawang ±10 px.
bila bola dalam kotak penalti sendiri & bergerak ke arah gawang & speed > 250:
  keluar sedikit (x maju sampai 40 px dari garis) bila bola < 120 px.
DIVE (saat tembakan mengarah ke gawang & bola < 260 px dari garis):
  prediksi titik potong bola dengan garis gawang (yIntercept);
  bila |yIntercept − kiperY| < saveRadius → DIVE ke yIntercept
  (kecepatan 430 px/s, durasi maks 0.5 dtk).
  Saat kontak dengan bola (jarak < 16 px):
    bila ball speed < catchThreshold → CATCH: kiper memiliki bola,
      lalu DISTRIBUTE setelah 0.6 dtk (oper ke DF terdekat, SFX pass).
    bila lebih cepat → PARRY: bola memantul (velocity dibalik arah x,
      ×0.45, sudut acak ±25° via rng), kiper terjatuh 0.8 dtk (animasi
      tergeletak — dipakai shot #2), SFX bounce + crowd "oooh".
  Kiper lawan di shot #2: dive gagal (scripted staging, bukan AI live).
```

**Anti-bengong (M5):** tiap pemain AI tanpa target selama 1.5 dtk → paksa
RETURN ke home; tiap 2 dtk QA-log internal (bukan tampil) memastikan semua
10 pemain punya target gerak. Bila carrier AI diam > 2 dtk (terjebak di
sudut) → paksa PASS ke rekan terjauh dari lawan.

### 4.6 Gol & restart (`match.js` + `ball.js`)

```
checkGoal() — dipanggil tiap step saat bola melewati garis gawang:
  gol SAH hanya bila: pusat bola melewati garis gawang (x < 90 atau
  x > 1190, penuh: pusat + radius di luar garis) DAN y bola di antara
  kedua tiang (300 < y < 420) DAN bola tidak dimiliki (owner null).
  Bola yang melewati garis DI LUAR tiang = BUKAN gol → goal line keluar.
  Efek gol: skor++, events.push({goal, scorer: lastTouch player}),
    banner GOAL! + confetti + shake + SFX whistle pendek + cheer + horn,
    feed: "GOAL! Bimo 67' — Muddy Boots lead 2–1!", fase = GOAL (1.5 dtk),
    lalu kickoff ulang (tim kebobolan kickoff, formasi reset, jam lanjut).

// Bola keluar — lastTouch menentukan pihak yang berhak:
throwIn: bola melewati touchline (y < 100 atau y > 620).
  Berhak: tim LAWAN dari lastTouch. Bola ditempatkan di (clamp(x,120,1160),
  garis touchline), diberikan ke pemain berhak terdekat (teleport kecil
  30 px bila perlu, tanpa animasi jalan). Banner kecil 0.8 dtk:
  "Throw-in — Muddy Boots". Jam berhenti selama restart.
corner: bola melewati garis gawang DI LUAR tiang, lastTouch = penyerang
  (tim yang menyerang gawang itu). Bola di sudut terdekat (titik corner),
  lalu setelah 0.6 dtk OTOMATIS ditendang ke kotak penalti (cross:
  kecepatan 420 ke titik (x kotak, y acak 300..420), SFX kick).
  Banner: "Corner — Golden Eagles".
goalKick: bola melewati garis gawang DI LUAR tiang, lastTouch = bek/kiper
  (tim yang bertahan di gawang itu). Bola ke kiper tim bertahan di
  (garis+40, 360); kiper distribute otomatis setelah 0.8 dtk ke DF.
  Banner: "Goal kick — Muddy Boots".
dropBall (anti-macet R2): bola diam (speed < 8, owner null) > 3 dtk dan
  bukan di tengah restart → wasit meniup peluit pendek, bola dipindah ke
  pemain terdekat dari tim yang terakhir menyentuh, banner "Drop ball".
  Juga: bola terjebak di belakang gawang (x < 60 atau x > 1220) > 1 dtk
  → langsung goal kick/corner sesuai lastTouch (jangan tunggu 3 dtk).
```

### 4.7 Aturan jam (`match.js`)

```
Durasi: 2 babak × 60 detik WAKTU NYATA (total 120 dtk + jeda + ET).
Match clock: 1 detik nyata = 0.75 menit pertandingan.
  babak 1: 00:00 → 45:00 (elapsed 0..60 dtk nyata)
  babak 2: 45:00 → 90:00 (elapsed 0..60 dtk nyata)
  ET (golden goal): 90:00 → 112:30 (30 dtk nyata × 0.75 = 22.5 menit)
Tampil: MM:SS (menit = floor(matchMinutes), detik = floor(frac×60)).
  Contoh: elapsed babak 2 = 29.87 dtk → 22.4 menit → 45:00 + 22:24 = 67:24
  (angka shot #2 — Developer HARUS bisa mereproduksi 67:24 di staging).
Jam HANYA berjalan di fase PLAY dan EXTRA-TIME (berhenti di GOAL, RESTART,
COUNTDOWN, HALF-TIME, PAUSED, PENALTY, ENDING, TITLE).
Half-time: peluit 2× saat elapsed babak 1 = 60 dtk; layar half-time;
  auto-lanjut 5 dtk atau tombol "Start 2nd Half".
Full-time: peluit 3× saat elapsed babak 2 = 60 dtk; bila skor beda → ENDING;
  bila seri → EXTRA-TIME (banner golden goal), lalu PENALTY bila masih seri.
Statistik jam: possession % = waktu tiap tim memiliki bola / total waktu
  PLAY (dihitung per step, akumulasi dt saat owner di tim itu).
```

### 4.8 Seeded PRNG & determinisme (`random.js`)

```
mulberry32(seed): state uint32; next() → float [0,1).
  Satu instance `rng` per match, dibuat di freshMatchState(seed):
    live play: seed = (Date.now() % 2147483647) — acak tiap pertandingan.
    shot mode: seed = ?seed= (default 7).
  SEMUA keacakan gameplay mengalir lewat rng ini: AI tackle sukses,
  error sudut tembakan, pantulan parry, posisi support, komentar acak,
  partikel dekoratif, goyangan penonton. TIDAK ADA Math.random() atau
  Date.now() di logika sim (Date.now() hanya di seed awal live play dan
  di statistik waktu bermain untuk layar akhir — bukan untuk sim).
  Posisi tetap (formasi, lumpur, genangan, iklan) = konstanta di config.js,
  BUKAN dari rng (supaya staging shot tidak bergantung seed).
  Akibat: dua pertandingan dengan seed sama + input naskah sama → hasil
  sama. Mode ?shot= memakai seed ini + state eksplisit → screenshot
  reproduksibel byte-per-biji secara visual.
```

### 4.9 `window.__shotReady` (kontrak dengan `take-shots.mjs`)

```
Di mode ?shot=N (lihat §6): main.js TIDAK menjalankan rAF loop normal.
  stageShot(name) → bangun state eksplisit → render() SEKALI → render()
  SEKALI LAGI (frame kedua, agar DOM HUD & canvas sinkron — pola starter) →
  window.__shotReady = true.
take-shots.mjs menunggu __shotReady === true (timeout 15 dtk), lalu
  waitForTimeout(400) (settling font/DOM), lalu screenshot JPEG.
Syarat: di shot mode, SEMUA animasi dibekukan — tidak ada rAF lanjutan,
  tidak ada setInterval, jam tidak berjalan, partikel di-freeze pada frame
  staging (confetti digambar pada posisi TETAP dari seed), penonton digambar
  pada fase sinus TETAP (t = konstanta dari seed). Audio TIDAK dibuat di
  shot mode (tanpa gestur pengguna; guard: AudioContext hanya dibuat di
  event handler klik/tombol).
```

---

## 5. RENCANA `main.ts` (entrypoint grader)

Mengikuti perilaku `main.ts` point-and-click (pola kanonis yang sudah lolos
QA di proyek sebelumnya) — **ditulis baru oleh Developer dengan kata-katanya
sendiri** (bukan copy-paste; lihat §9 soal transcript gate):

```
main.ts (Node 22, stdlib saja — import dari 'node:fs', 'node:path', 'node:url'
  + './vendor/makefun-game.ts'):
  1. repoRoot = fileURLToPath(new URL('.', import.meta.url))   // /bot di grader
     outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
     // JANGAN pakai process.cwd() — grader menjalankan dari cwd '/' (bukan /bot).
  2. mkdirSync(outputDir, { recursive: true })   // jangan hapus/rename outputDir
  3. cpSync(repoRoot/game → outputDir/game, recursive)
     mkdirSync(outputDir/screenshots); cpSync(repoRoot/screenshots → outputDir/screenshots)
     // File disalin sebagai file BARU (mode default penulisan, bukan mode repo 0444).
  4. caps: DossierCaps = {
       text_max_bytes: 163840,
       screenshots: { max: 4, max_bytes: 262144 },
       game_max_files: 993, game_max_bytes: 50331648,
       game_path_max_bytes: 1000 }
  5. dossier = buildDossier(outputDir, caps)   // dari ./vendor/makefun-game.ts
     writeFileSync(outputDir/dossier.json, dossier)
  6. Bila DossierError: cetak SEMUA refusal (helper sendiri yang me-walk
     outputDir dan memeriksa tiap cap — mengikuti logika starter) ke stderr,
     exit code 1. Bila sukses: exit 0, tanpa output lain.
Determinisme: tanpa Date.now()/Math.random()/env lain di jalur tulis;
  cpSync + buildDossier murni fungsi isi file → dua run byte-identik.
  Verifikasi lokal: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  dua kali ke dua direktori, `diff -r` / sha256 seluruh out/ harus identik.
  Waktu: menyalin <1 MiB → <1 dtk (jauh di bawah batas 10 dtk).
  JANGAN menulis action log / run-summary / file lain ke /output — kontrak
  program/v1 HANYA: game/ + screenshots/ + dossier.json (pola starter yang
  terverifikasi di RULES.txt: "copies game/ and screenshots/ … and writes
  /output/dossier.json with buildDossier").
```

**`.gitignore` (wajib):**
```
out/
out2/
node_modules/
.DS_Store
```
**JANGAN** memasukkan `vendor/` ke `.gitignore` — file vendor yang ter-ignore
tidak ikut ke grader (`/bot` hanya berisi file ter-track git) dan import
`./vendor/makefun-game.ts` akan gagal (RULES.txt / check run_completes).
Verifikasi: `git ls-files | grep vendor` harus menampilkan
`vendor/makefun-game.ts` sebelum submit.

---

## 6. RENCANA `serve.ts` + `take-shots.mjs` + `shots.json`

### 6.1 `serve.ts`
Server statis lokal (stdlib saja, tulis ulang dengan kata sendiri): serve
`./game` di `http://localhost:8080` (flag `--port <n>`), tolak path di luar
`game/` (403), MIME per ekstensi (`.html/.js/.mjs/.css/.json/.png/.jpg/.svg`),
404 bila bukan file. Hanya untuk dev/playtest — bukan deliverable grader.
Perintah: `node serve.ts` (di shell terpisah saat ambil screenshot).

### 6.2 `shots.json` (root, format pola starter)

```json
[
  {"name": "1-kickoff.jpg", "query": "?shot=kickoff&seed=7"},
  {"name": "2-goal.jpg", "query": "?shot=goal&seed=7"},
  {"name": "3-title.jpg", "query": "?shot=title&seed=7"},
  {"name": "4-fulltime.jpg", "query": "?shot=fulltime&seed=7"}
]
```

### 6.3 `take-shots.mjs`
Playwright-core + Chromium headless (`~/.cache/ms-playwright`,
chromium-1255 — sudah terbukti di VM; bila `chromium.launch` gagal, cek
dulu `ls ~/.cache/ms-playwright` sebelum mengubah apa pun). Pola:

```
base = 'http://localhost:8080/index.html'
browser = chromium.launch({ args: ['--no-sandbox'] })
page = browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
untuk tiap shot di shots.json:
  page.goto(base + shot.query, { waitUntil: 'load' })
  page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 })
  page.waitForTimeout(400)
  buf = page.screenshot({ type: 'jpeg', quality: 82 })
  tulis ke ./screenshots/<shot.name>; log nama + ukuran byte
  bila ukuran > 262144: ulangi dengan quality 78, lalu 74 (JANGAN ubah
  resolusi di bawah 1280×720; target tiap file ≤200 KiB)
browser.close()
```
Jalankan: `node serve.ts` (shell 1) lalu `node take-shots.mjs` (shell 2).
**Verifikasi QA:** tiap file 1280×720, ≤256 KiB, buka visual tiap shot.

### 6.4 Definisi 4 shot — `shots.js: stageShot(name)`

Semua shot: viewport 1280×720, seed 7, animasi dibekukan, `__shotReady`
setelah 2 render. Tabel staging eksplisit (Developer: tulis nilai-nilai ini
sebagai konstanta di `shots.js`, bukan hasil simulasi):

| # | File / shot | State eksplisit | Komposisi (wajib terlihat) |
|---|---|---|---|
| 1 | `1-kickoff.jpg` / `?shot=kickoff` | Fase COUNTDOWN→PLAY awal: skor `MUD 0 — 0 GLD`, jam `00:00`, `1ST HALF`; formasi kickoff (§4.1); bola di (640,360); controlled = FW Muddy Boots (cincin emas); feed: `"KICK-OFF! The Kampung Cup final is underway!"` | Seluruh lapangan top-down: dua gawang + jaring, 10 pemain + 2 kiper, bola tengah, scoreboard + clock besar, tribun + lampu sorot. **COVER — memuat keenam elemen wajib.** |
| 2 | `2-goal.jpg` / `?shot=goal` | Fase GOAL (freeze): skor `MUD 2 — 1 GLD`, jam `67:24`, `2ND HALF`; bola DI DALAM jaring gawang kiri (x≈70, y≈350); banner besar `"GOAL!"` + `"Bimo 67' — his second of the night!"`; confetti aktif (posisi tetap dari seed); kiper Eagles tergeletak (dive gagal) di (150,390); pencetak gol Bimo lengan terangkat di dekat kotak; penonton melompat (fase sinus tetap); feed 3 baris termasuk gol. | Momen gol yang meledak: bola di jaring, confetti, banner, kiper jatuh, skor+jam update. |
| 3 | `3-title.jpg` / `?shot=title` | Layar TITLE: judul `"KAMPUNG CUP"`, subjudul `"Underdogs of the Muddy Pitch"`; kedua tim + nama pemain (5+5) + nomor; kesulitan **Semi-Pro terpilih** (highlight); tombol `"START MATCH"`; panel kontrol singkat; latar lapangan senja + pemain idle + penonton. | Title screen lengkap & cantik; teks Inggris terbaca. |
| 4 | `4-fulltime.jpg` / `?shot=fulltime` | Layar ENDING (menang): `"FULL TIME — MUDDY BOOTS WIN THE CUP!"`, trofi emas + confetti; skor akhir `MUD 2 — 1 GLD`; statistik: Shots 9–6, Possession 54%–46%, Scorers: Bimo 23', 67', Rian 51'; tombol `"Play Again"` + `"Change Difficulty"`; latar lapangan + pemain merayakan. | Bukti pertandingan BISA BERAKHIR + statistik + replay. |

**Aturan staging (mengikat):** screenshot adalah render ASLI dari kode game
(bukan mockup/komposisi/gambar luar). `stageShot` membangun state lewat
fungsi state yang sama dengan live play (`freshMatchState` + setter),
bukan lewat DOM palsu — supaya yang terlihat di shot adalah yang benar-benar
bisa terjadi di game. Nama file diawali angka agar shot 1 menjadi cover
(first by name). QA wajib memeriksa tiap shot pada ukuran 768×480 (ukuran
cover di contact sheet judge): HUD harus tetap terbaca.

---

## 7. RENCANA AUDIO (WebAudio, sintetis — NOL file audio)

`audio.js`: satu `AudioContext` (dibuat/resume HANYA di event handler
interaksi pertama — klik Start / keydown — sesuai autoplay policy);
`masterGain` → `musicGain` + `sfxGain`; mute via `M` / tombol (masterGain 0,
preferensi di localStorage dalam try/catch). Semua SFX memakai oscillator +
noise buffer yang dibuat di kode (buffer noise putih 1 dtk dibuat sekali
saat init). Musik: step sequencer sederhana (lihat A10).

| # | SFX / musik | Pemicu | Parameter synth (cukup detail untuk diimplementasi) |
|---|---|---|---|
| A1 | Kick (tendangan) | shoot / pass keras / clearance | sine 120→60 Hz pitch drop, 0.12 dtk + noise burst lowpass 800 Hz 0.05 dtk; gain 0.5 + 0.5×power |
| A2 | Pass (operan) | pass (K/X/klik kiri) | sine 800 Hz, 0.03 dtk, gain 0.25; click pendek |
| A3 | Bounce (pantul tiang) | bola kena tiang | triangle 1200 Hz + harmonic 2400 Hz, decay exp 0.15 dtk, gain 0.4 (metallic ping) |
| A4 | Whistle (peluit) | kickoff (1× pendek 0.4 dtk), gol (1× pendek), half-time (2× 0.4 dtk), full-time (3×: 0.4 + 0.4 + 1.2 dtk) | noise buffer → bandpass 2200 Hz Q=8 + sedikit vibrato (LFO 30 Hz pada freq filter); gain 0.5 |
| A5 | Crowd cheer (gol) | gol, kemenangan | noise putih → bandpass lebar 400–3000 Hz, swell attack 0.15 dtk → sustain 1.0 dtk → release 0.5 dtk, gain 0.6; + 3 "whistle" penonton acak (sine 1800–2600 Hz, 0.2 dtk, gain 0.08) |
| A6 | Crowd ambience | loop saat PLAY | noise cokelat (brown noise, integrasi noise putih) → lowpass 500 Hz, gain 0.05; gain naik ke 0.12 saat bola < 200 px dari gawang mana pun; + murmur acak: blip sine 300–600 Hz tiap 0.5–2 dtk (rng), gain 0.03 |
| A7 | UI click | tombol, ganti kesulitan, pause | square 600 Hz, 0.04 dtk, gain 0.2 |
| A8 | Goal horn / fanfare | gol + kemenangan | 3 nada brass: sawtooth C4–E4–G4 (261/329/392 Hz) serentak 0.7 dtk → lowpass 1200 Hz, gain 0.35; + nada ke-2 (C5) di akhir 0.3 dtk |
| A9 | Countdown beep | tiap angka 3-2-1 kickoff | sine 880 Hz, 0.12 dtk, gain 0.3; beep terakhir (GO!) 1320 Hz, 0.25 dtk |
| A10 | Musik latar | title screen & half-time (loop); volume rendah saat PLAY | chiptune pentatonik C mayor, tempo 112 BPM, square lead (melodi 8 bar, pola naik-turun) + triangle bass (root note tiap beat) + noise hat tiap off-beat (gain 0.05); musicGain 0.12 (title) / 0.05 (play); sequencer via setInterval 8th-note scheduling (lookahead 0.1 dtk) |
| A11 | Tackle / slide | tekel berhasil/gagal | noise → highpass sweep 400→4000 Hz, 0.18 dtk, gain 0.3 (swish); + thump kecil (sine 90 Hz, 0.08 dtk) bila berhasil |

**Aturan audio:** tanpa file audio, tanpa fetch, tanpa AudioWorklet; semua
dari Web Audio murni. Bila AudioContext gagal dibuat (browser lama), game
tetap jalan penuh tanpa suara (fail-soft: semua pemanggilan SFX dibungkus
guard `if (!ctx) return`).

---

## 8. KEPUTUSAN ARSITEKTUR

| # | Keputusan | Alasan |
|---|---|---|
| D1 | Kamera tetap 1280×720, seluruh lapangan dalam satu layar | Kritis untuk screenshot: keenam elemen wajib harus muat di shot #1; tanpa scrolling = tanpa risiko elemen terpotong |
| D2 | Canvas 2D (bukan DOM/SVG per pemain, bukan WebGL) | Paling andal lintas browser; 10 pemain + partikel + penonton murah di canvas; DOM hanya untuk HUD/teks (tajam, mudah dibaca juri) |
| D3 | Lapisan statis lapangan di-pre-render ke offscreen canvas | Performa: rumput stripes + garis + tribun digambar sekali, bukan 60×/dtk; per frame hanya pemain/bola/efek + overlay penonton |
| D4 | Satu objek `MatchState` sebagai sumber kebenaran; event queue antar modul | Menghindari import silang & state tersebar; mudah di-stage untuk screenshot; mudah di-debug |
| D5 | Fixed timestep 1/60 + clamp delta 0.25 dtk | Sim deterministik & stabil saat tab switch; render boleh pakai waktu dinding |
| D6 | Satu RNG mulberry32 per match; semua keacakan gameplay lewat rng | Reproduksibilitas shot mode; QA bisa mengulang skenario dengan seed |
| D7 | Semua angka tuning di `config.js` (satu tempat) | Playtest/tune kesulitan tanpa menyentuh logika (mitigasi R1) |
| D8 | Muddy Boots selalu menyerang gawang kiri (tanpa ganti sisi babak 2) | Arcade: pemain tidak bingung arah; screenshot selalu konsisten (gol pemain = gawang kiri) |
| D9 | Tanpa offside/kartu/pelanggaran; tanpa mode karier; tanpa touch/mobile | Scope: satu final yang padat > banyak mode tipis; disebutkan jujur di How to Play |
| D10 | `main.ts` HANYA salin + dossier (tanpa action log / simulasi headless) | Kontrak program/v1 yang terverifikasi di RULES.txt; simulasi headless tidak diminta gate dan menambah risiko non-determinisme |
| D11 | Penalti P2 sebagai mode overlay terpisah (bukan di lapangan penuh) | Lebih mudah dibaca di layar & diimplementasi; aim + power bar jelas; kiper AI menebak zona |
| D12 | localStorage HANYA untuk preferensi mute (+ best result bila D11 hidup), selalu try/catch | Hosting memblokir cookie; localStorage bisa mati di private mode — game tidak boleh crash karenanya |
| D13 | Teks in-game Bahasa Inggris; dokumen & komentar arsitektur boleh Indonesia | Judge membaca screenshot (Inggris); komentar kode Inggris agar outline dossier terbaca juri |
| D14 | Vendor dari kit point-and-click (byte-identik dengan space) | R7 tertutup — kedua salinan sama; pilih yang terbaru, verifikasi sha256 |

---

## 9. RISIKO & MITIGASI

| # | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| R1 | AI terlalu mudah / terlalu sulit | Game terasa rusak saat dimainkan manusia (finalist review) | 3 kesulitan; SEMUA angka di `config.js`; playtest Tahap 3 + QA main 2 pertandingan penuh tiap kesulitan; tune ±20% bila perlu |
| R2 | Bola macet (sudut, belakang gawang, antar pemain) | Permainan berhenti; pertandingan tidak bisa berakhir | Drop-ball otomatis (§4.6) + timeout paksa semua restart + bola di belakang gawang langsung restart |
| R3 | Gol tidak terdeteksi / terdeteksi salah | Skor salah; klaim "complete game" runtuh | Deteksi hanya di segmen antara tiang + pusat bola melewati garis penuh; QA uji tembakan sudut sempit & dari luar tiang |
| R4 | Screenshot >256 KiB | Check `screenshots` FAIL | JPEG q82 → turun 78 → 74 bila perlu; QA cek ukuran tiap file; JANGAN turunkan resolusi |
| R5 | HUD tidak terbaca di contact sheet (cover 768×480) | Judge tidak melihat skor/jam → kalah duel | Skor ≥40 px bold, jam ≥28 px, panel gelap `#101418cc` di belakang teks; QA tinjau shot 1 pada 768×480 |
| R6 | Teks kriteria judge soccer berbeda dari asumsi | Prioritas desain meleset | Struktur 5 kriteria program/v1 stabil lintas bounty; butir 1 diambil dari brief terverifikasi. **Begitu kit soccer tersedia: baca teks verbatim, sesuaikan hanya bila ada perbedaan material; laporkan ke koordinator.** |
| R7 | `vendor/makefun-game.ts` lokal tidak cocok dengan kit soccer | `dossier_matches` FAIL | **TERTUTUP di Tahap 2:** kedua salinan lokal byte-identik (sha256 `dc671875…`). Bila kit soccer ternyata membawa vendor berbeda: ganti vendor, ulangi `main.ts`, verifikasi sha baru — laporkan ke koordinator. |
| R8 | Transkrip tidak lengkap (sesi subagent hilang) | Gagal transcript gate / tidak dapat hadiah | Bundle dari sesi top-level SETELAH semua subagent selesai; semua sesi Tahap 1–5 masuk bundle (wewenang Tahap 5) |
| R9 | Waktu mepet (17 jam, 5 tahap) | Scope membengkak → tidak submit | MVP dulu (§7.1 spek); urutan potong §3.1; submit pertama paling lambat 17:00 WIB |
| R10 | Repo dibuat sebelum kompetisi dibuka | Ditolak `repo_created_after_open` | Buat repo BARU di Tahap 5, 8 Des (kompetisi dibuka 7 Des 23:00 WIB — sudah lewat, aman) |
| R11 | Performa: 10 pemain + partikel + penonton animasi | Lag di Chrome | Pre-render lapangan statis (D3); penonton = titik precomputed + offset sinus murah; partikel <200; QA ukur FPS |
| R12 | Audio tidak berbunyi (autoplay policy) | Kesan "game bisu" | AudioContext dibuat/resume pada interaksi pertama; tombol Start = gestur pengguna; guard fail-soft bila ctx gagal |
| R13 | Developer menyalin starter/main.ts proyek lama mentah | `thinking_reproduces` turun (baris disalin dihitung bukan authored) | **Developer menulis `main.ts`/`serve.ts`/game dengan kata-katanya sendiri** lewat tool write/edit di sesinya; dokumen ini panduan desain, BUKAN sumber salinan. Satu-satunya salinan byte-for-byte: `vendor/makefun-game.ts` + LICENSE. |
| R14 | `vendor/` ter-ignore / tidak ter-commit | Import vendor gagal di grader (`/bot` hanya file ter-track) | `.gitignore` JANGAN berisi `vendor/`; verifikasi `git ls-files` sebelum submit (§5) |
| R15 | `node cli/makefun.mjs check` dijalankan dengan kit Space | Check memakai `competition.yaml` + slug Space → hasil salah/menyesatkan | **JANGAN jalankan CLI check dari kit lokal Space/Point-and-Click untuk repo soccer.** QA verifikasi gate secara manual (§10 checklist) + `main.ts` dua run. CLI check hanya boleh dipakai begitu kit soccer tersedia. |
| R16 | Shot #2 (gol) tidak meyakinkan bila staging tidak tepat | Duel kalah: gol adalah bukti "fun" | Staging eksplisit §6.4 (bola di jaring, kiper jatuh, confetti, banner); QA bandingkan dengan gol live sungguhan |

---

## 10. CHECKLIST SERAH TERIMA KE DEVELOPER (Tahap 3)

**Sebelum menulis kode:**
- [ ] Baca `01-spesifikasi-analyst.md` (§5–§7) + dokumen ini sampai habis.
- [ ] Salin `vendor/makefun-game.ts` dari kit lokal point-and-click ke
      `~/workspace/makefun-soccer-game/vendor/`; verifikasi
      `sha256sum` = `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
- [ ] Salin LICENSE MIT dari kit lokal (bukan tulis sendiri).
- [ ] Cek `node --version` (≥22.18; VM: v24.22.1) dan `ls ~/.cache/ms-playwright`
      (chromium-1255 tersedia untuk `take-shots.mjs`).
- [ ] Buat struktur folder §2. Tulis `.gitignore` (out/, node_modules/,
      .DS_Store — TANPA vendor/).

**Selama menulis kode:**
- [ ] Tulis SEMUA kode dengan kata-katamu sendiri lewat tool write/edit
      (jangan copy-paste starter/proyek lama — risiko R13). Satu-satunya
      salinan: vendor + LICENSE.
- [ ] Ikuti urutan modul §3.1. Semua angka tuning HANYA di `config.js`.
- [ ] Tanpa `Math.random()` / `Date.now()` di logika sim — hanya `rng`
      (mulberry32). Tanpa `fetch`/XHR/WebSocket; tanpa `eval`/`new Function`;
      tanpa CDN/font/gambar luar; tanpa `data:` script.
- [ ] Fungsi terpenting di ATAS tiap file (outline judge); nama file/fungsi
      deskriptif (§2); komentar kode Bahasa Inggris.
- [ ] Total teks source ≤120 KiB (cek: `wc -c game/src/*.js game/index.html`).
- [ ] HUD: skor ≥40 px bold, jam ≥28 px, panel gelap di belakang teks.

**Sebelum serah terima ke QA:**
- [ ] Game bisa dimainkan utuh di Chrome desktop via `node serve.ts`:
      title → kickoff → gol → half-time → babak 2 → full-time → Play Again;
      seri → golden goal → penalti (atau fallback draw bila P2 dipotong).
- [ ] 4 screenshot via `take-shots.mjs` (1280×720, tiap file ≤256 KiB);
      shot 1 memuat keenam elemen wajib; tinjau shot 1 pada 768×480.
- [ ] `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` DUA kali ke dua
      direktori → `diff -r` / sha256 seluruh `out/` identik; `dossier.json`
      ≤1,5 MiB; source tidak terpotong di dossier.
- [ ] DevTools Network = 0 request saat bermain 60 detik (file:// atau
      server lokal); console 0 error.
- [ ] Playtest: 2 pertandingan penuh tiap kesulitan; uji gol dari sudut
      sempit & dari luar tiang; uji throw-in/corner/goal kick; uji bola macet
      (drop ball); uji pause/mute/restart.
- [ ] Serahkan: repo kerja + `out/` terverifikasi + 4 screenshot + catatan
      apa yang dipotong (bila ada) + daftar angka tuning akhir. JANGAN submit
      (butuh wallet + persetujuan Bapak; wewenang Tahap 5).

---

## 11. SUMBER (dibaca 8 Des 2026 ~06:00 WIB)

1. `~/workspace/makefun-soccer-game/01-spesifikasi-analyst.md` (Tahap 1,
   643 baris) — spesifikasi lengkap, brief terverifikasi Scout 8 Des 05:48 WIB.
2. `~/workspace/makefun-space-exploration/kit/best-space-exploration-game-20261204-1200-kit/RULES.txt`
   (program/v1, dibaca penuh) — gate, dossier, judge view, heats, finalist
   review, submit, kuota, transcript gate.
3. `~/workspace/makefun-point-and-click/ARCHITECTURE.md` + `main.ts` +
   `serve.ts` + `take-shots.mjs` + `shots.json` + `game/src/shots.js` —
   pola terbukti (main.ts kanonis, shot mode, `__shotReady`).
4. `~/workspace/makefun-space-exploration/02-arsitektur-architect.md` +
   `main.ts` + `shots.json` — pola kedua; `main.ts` space ≡ point-and-click
   secara perilaku (hanya komentar/nama berbeda).
5. Vendor: `sha256sum` kedua kit lokal — byte-identik `dc671875…` (56.282 byte).
   API `buildDossier`/`DossierCaps`/`DossierError` dibaca dari source vendor.
6. Prompt pembuka proyek: `~/workspace/makefun-soccer-game/prompt-pembuka.txt`.

---
*Disusun oleh SOLUTION ARCHITECT (Tahap 2/5). Tidak ada kode lengkap yang ditulis pada tahap ini — hanya rancangan & pseudocode. Siap diserahkan ke DEVELOPER (Tahap 3).*
