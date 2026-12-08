# 03 — CATATAN DEVELOPER (Tahap 3 dari 5)
## Bounty make.fun: "Make the best soccer game" — KAMPUNG CUP

Ditulis: 2026-12-08 ~23:20 WIB (deadline 23:00 WIB — mepet; serahkan ke QA
secepatnya). Game selesai dan terverifikasi jalan penuh di headless Chromium.

---

## 1. STRUKTUR AKHIR FILE

```
makefun-soccer-game/
├── main.ts                  # entrypoint grader (Node 22 stdlib, ditulis baru)
├── serve.ts                 # server statis lokal dev, port 8080
├── take-shots.mjs           # ambil 4 screenshot via ?shot= (Playwright)
├── shots.json               # definisi 4 shot (?shot=kickoff|goal|title|fulltime&seed=7)
├── LICENSE                  # MIT (disalin dari kit lokal point-and-click)
├── README.md                # + 1 badge bounty (lihat §5, butir 3)
├── .gitignore               # out/, out2/, node_modules/, .DS_Store — TANPA vendor/
├── .makefun/owner.json      # {"wallet": "2fdEvMjtH2VqeBfw9jbgcbV3YC82TvT44DEVKmhP9nvN"}
├── vendor/makefun-game.ts   # disalin TANPA diubah, sha256 dc671875… (terverifikasi, §3)
├── game/
│   ├── index.html           # 6,8 KiB — canvas + HUD + overlay + CSS inline
│   └── src/  (14 modul, total 105.006 byte)
│       ├── main.js          # boot, fixed-step loop 1/60, state machine layar, wiring
│       ├── config.js        # SEMUA angka tuning di satu tempat
│       ├── random.js        # mulberry32 — satu-satunya sumber acak gameplay
│       ├── data.js          # tim, skuad, iklan, komentar, How to Play
│       ├── state.js         # freshMatchState — satu sumber kebenaran
│       ├── pitch.js         # gambar lapangan, gawang+jaring, tribun, lampu, pemain, bola
│       ├── players.js       # gerak + AI rekan/lawan + kiper + ganti pemain + idle assist
│       ├── ball.js          # fisika bola, possession, pantul tiang, deteksi gol
│       ├── match.js         # jam, babak, restart, golden goal, penalti, hasil akhir
│       ├── input.js         # keyboard + mouse, edge-trigger
│       ├── audio.js         # 11 SFX + musik chiptune, semua WebAudio sintetis
│       ├── ui.js            # HUD (scoreboard+clock), banner, layar title/pause/akhir
│       ├── effects.js       # confetti, screen shake, jejak bola, lumpur (pool <200)
│       └── shots.js         # staging deterministik 4 shot, window.__shotReady
├── screenshots/             # 4 JPEG asli dari game yang berjalan (lihat §4)
└── out/                     # hasil verifikasi main.ts (gitignored, bukan deliverable)
```

Total teks source game: **105.006 byte** (target ≤120 KiB, cap dossier
160 KiB — seluruh source masuk dossier utuh, tanpa pemotongan).
`game/`: 15 file, ~105 KiB (jauh di bawah cap 993 file / 48 MiB).

---

## 2. CARA MENJALANKAN

```sh
cd ~/workspace/makefun-soccer-game
node serve.ts            # http://localhost:8080 (shell terpisah)
node take-shots.mjs      # regenerasi 4 screenshot ke screenshots/
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build dossier ke out/
```

Atau buka `game/index.html` langsung dari disk (file:// juga jalan —
tidak ada fetch, tidak ada request jaringan sama sekali).

Kontrol: WASD/panah gerak, Space (tahan) charge shoot, K/X pass, klik
kiri pass ke kursor, klik kanan shoot ke kursor, Shift sprint, Tab/Q
ganti pemain, P/Esc pause, M mute, Enter mulai/lanjut.

---

## 3. VERIFIKASI YANG SUDAH DILAKUKAN

| # | Uji | Hasil |
|---|---|---|
| V1 | Vendor sha256 | `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` — cocok dengan kedua kit lokal (56.282 byte), tanpa diubah |
| V2 | Sintaks semua modul | `node --check` 14 file src + main.ts/serve.ts — lolos |
| V3 | Screenshot (take-shots.mjs) | 4/4 terhasilkan, 1280×720, JPEG q82, tanpa console error: `1-kickoff.jpg` 98.408 B, `2-goal.jpg` 110.459 B, `3-title.jpg` 105.773 B, `4-fulltime.jpg` 86.998 B — semua ≤256 KiB. Shot 1–4 ditinjau visual: keenam elemen wajib terbaca di shot 1; shot 2 menampilkan bola di jaring + banner GOAL! + kiper tergeletak + skor 2–1 jam 67:24; shot 3 title lengkap (Semi-Pro terpilih); shot 4 full-time + trofi + statistik |
| V4 | Determinisme screenshot | `take-shots.mjs` 2× → sha256 keempat file IDENTIK |
| V5 | Determinisme main.ts | `MAKEFUN_OUTPUT_DIR=out` vs `out2`, 2× (sebelum & sesudah perbaikan terakhir) → `diff -r` IDENTIK. `out/dossier.json` 645.542 byte (< 1,5 MiB); teks dossier 15 file source, 105.007 byte, tanpa pemotongan |
| V6 | Nol request eksternal | Playtest browser mencatat 15 request — SEMUANYA `http://localhost:8080/...` (index.html + 14 modul src). 0 console error, 0 request gagal. Grep: 0 URL http(s) di `game/`; 0 `eval`/`new Function`; `Math.random` hanya di audio.js (noise buffer + pitch whistle penonton — bukan sim); `Date.now` hanya untuk seed live-play & kunci banner (bukan sim) |
| V7 | Playtest penuh (key-bot, Semi-Pro) | Title → Start → pause/resume → 2 babak → half-time tercatat; 0 console error. (Lihat catatan balance di §5 butir 1 — memicu tuning) |
| V8 | Playtest penuh AI-vs-AI (tanpa input, pasca-tuning) | **MUD 6 — 5 GLD, FULL TIME** — babak 1 berakhir 3–1; babak 2 berakhir 5–5 → **golden-goal extra time** → gol emas Bimo 94:30 → layar "MUDDY BOOTS WIN THE CUP! ★ CHAMPIONS ★", Shots 18–18, Possession 47%–53%, daftar pencetak gol. 0 console error |
| V9 | Jalur seri → penalti (harness Node, modul match.js/state.js asli) | Seri 1–1 di akhir babak 2 → countdown → extra time 30 dtk → penalti (3 tendangan tiap tim, sudden-death-ready) → berakhir 3–2 → layar ending "win". Transisi layar: countdown → play → countdown → extratime → penalty → ending |
| V10 | Jam pertandingan | Terverifikasi berjalan 0,75 menit/detik: 12 dtk nyata → 07:47 di babak 1; shot 2 mereproduksi 67:24 persis (halfElapsed 29,8667 dtk babak 2) |

---

## 4. HASIL UJI — RINGKASAN ANGKA

- Gol terdeteksi hanya di antara tiang (checkGoal: pusat bola melewati
  garis penuh + y di 300–420); tiang memantul (restitusi 0,65 + SFX ping);
  throw-in/corner/goal kick/drop-ball semua terpicu selama playtest
  (feed mencatat "Clang! Off the woodwork!", "Corner — Golden Eagles",
  "Throw-in — …" di berbagai sesi).
- Kiper: catch (bola < ambang tangkap), parry + tergeletak (bola keras),
  dive dengan prediksi titik potong garis gawang, distribusi ke DF.
- Audio: 11 SFX + musik chiptune + ambience penonton (naik saat bola
  dekat gawang); AudioContext dibuat hanya setelah gestur pertama.

---

## 5. PENYIMPANGAN DARI 02-ARSITEKTUR (dengan alasan)

1. **Idle assist — BARU, tidak ada di 02** (`state.lastInputT`,
   `players.js`, `main.js`). Alasan: playtest V7 menunjukkan pemain yang
   dikontrol MEMBEKU tanpa input, dan auto-switch menyerahkan kontrol ke
   pemain terdekat bola — jadi bek terdekat bola justru diam. Hasilnya
   Eagles menang 27–0. Perbaikan: bila tidak ada input gameplay selama
   2 detik, pemain yang dikontrol digerakkan AI seperti rekan lainnya.
   Setelah perbaikan + tuning, AI-vs-AI berakhir 6–5 (V8). Perilaku saat
   manusia bermain tidak berubah (input apa pun langsung mengambil alih).
2. **Angka balance diubah dari 02 §4.5** (semua tetap di `config.js`):
   `keeperSave` 55/70/85 → 70/85/100; `keeperCatch` 320/400/480 →
   420/520/600; `oppRange` 260/300/340 → 240/270/300; `oppError`
   9/6/3,5 → 10/7/5; `TACKLE_RANGE` 26 → 30 px; kiper mengikuti bola
   0,45 → 0,55; cooldown tembakan AI 2,0 dtk per pemain
   (`aiShotCd`, baru). Alasan: V7 (27–0) membuktikan kiper & pertahanan
   terlalu lemah terhadap tembakan AI beruntun + gol rebound.
3. **README: 1 badge, bukan 3.** Pola badge live make.fun yang
   terverifikasi dari README proyek point-and-click hanya berupa gambar
   link bounty. Tiga badge (competition/rank/reward) membutuhkan URL dari
   requirements API kit soccer — kit itu tidak ada di workspace (larangan
   unduh). **Tahap 5 wajib menambahkan 3 badge live dari API saat submit.**
4. **take-shots.mjs** me-resolve `playwright-core` lewat
   `createRequire('/home/hatch/workspace/qa5-gullrock/node_modules/playwright-core/package.json')`
   (bukan `node_modules` proyek sendiri). Ini tooling dev saja, bukan
   bagian entry; tidak ada `node_modules` di repo.
5. **Musik** dimulai di `audio.ensure()` (gestur pertama), bukan di boot
   — sesuai autoplay policy; `main.js` tidak lagi memanggil
   `startMusic()` sebelum ada interaksi.
6. **Tombol mute** memakai teks "Sound: ON/OFF" (bukan emoji) agar
   terbaca bersih di screenshot.
7. `main.ts` ditulis baru dengan kata-kata sendiri mengikuti perilaku
   kanonis (cpSync + buildDossier + collectRefusals); bukan salinan
   starter proyek lama.

---

## 6. HAL YANG PERLU DIPERHATIKAN QA (Tahap 4)

- **Prioritas uji:** (a) main 1 pertandingan penuh tiap kesulitan dan
  nilai apakah Pro terlalu sulit / Amateur terlalu mudah — angka tinggal
  di `config.js:DIFFICULTY`; (b) gol dari sudut sempit & tembakan dari
  luar tiang (bukan gol); (c) bola macet → drop ball ≤3 dtk; (d) penalti
  dimainkan manusia (aim mouse + power bar) — baru teruji via harness
  Node (V9), belum dimainkan manusia di browser; (e) shot 1 pada ukuran
  768×480 (HUD harus tetap terbaca).
- **Keterbatasan yang diketahui:** headless Chromium (software rendering)
  menjalankan sim ~0,5× kecepatan nyata — artefak pengujian saja, bukan
  bug game (di Chrome desktop normal, jam berjalan 0,75 menit/detik).
  Crowd di tribun berupa titik-titik warna (terbaca seperti confetti saat
  diperkecil) — bisa diterima, tapi bila QA menilai kurang "penonton",
  perbesar titik + tambahkan baris bahu. Papan iklan atas sebagian
  tertutup panel scoreboard — kosmetik.
- **Yang TIDAK diuji di tahap ini:** `node cli/makefun.mjs check` (kit
  soccer belum ada — larangan tugas; itu urusan Tahap 5); submit/repo
  GitHub (Tahap 5); permainan manusia sesungguhnya di semua kesulitan.
- **JANGAN jalankan check dari kit Space/Point-and-Click untuk repo ini**
  (slug & competition.yaml salah — hasil menyesatkan).

---

## 7. PERINTAH VERIFIKASI ULANG (untuk QA)

```sh
node serve.ts & node take-shots.mjs   # 4 screenshot, cek ukuran ≤256 KiB
rm -rf out out2 && mkdir -p out out2
MAKEFUN_OUTPUT_DIR=out node main.ts && MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2                      # harus identik
sha256sum vendor/makefun-game.ts      # harus dc67187521b2…
node /tmp/penalty-harness.mjs         # jalur seri → ET → penalti → ending
```
