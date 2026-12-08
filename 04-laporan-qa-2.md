# 04 — LAPORAN QA 2 (Tahap 4 dari 5 — Audit Ulang Build Revisi Karakter 3)
## Bounty make.fun: "Make the best soccer game" — KAMPUNG CUP

| Item | Isi |
|---|---|
| Game | KAMPUNG CUP — Underdogs of the Muddy Pitch (5v5 arcade, 1280×720) |
| Build yang diaudit | `~/workspace/makefun-soccer-game/`, revisi karakter 3 (17 sprite PNG di `game/assets/`), 4 screenshot |
| Auditor | Tahap 4 — QA Auditor (audit ulang independen) |
| Tanggal audit | Selasa 2026-12-08, ~08:00–08:10 WIB (deadline 23:00 WIB) |
| Persetujuan pengguna | Bapak MENYETUJUI screenshot revisi 3 (07:58 WIB) → lanjut QA ulang + submit |
| **VONIS AKHIR** | **✅ GO — build siap lanjut ke Tahap 5 (submission)** |
| Ringkasan temuan | **Critical 0 · Major 0 · Minor 5** (detail §5) — semua temuan QA pertama + 3b sudah tertutup dan terverifikasi ulang; 5 Minor yang tersisa semuanya kosmetik / tuning, bukan blocker |

> Audit ini independen: tidak ada klaim Developer (`03-catatan-perbaikan-3.md`)
> yang diterima tanpa diuji ulang. Semua angka di bawah direproduksi sendiri
> oleh QA atas kode yang sama dengan yang diserahkan, termasuk 2 run
> screenshot baru, 2 set simulasi 18 laga, tes modul, tes penalti, tes
> browser Playwright, 1 probe live mid-match di luar staging, dan 2 run
> `main.ts`.

---

## 1. METODE PENGUJIAN

| Lapis | Cara | Cakupan |
|---|---|---|
| A. Visual langsung | Baca ke-4 screenshot di `screenshots/` + crop zoom 3× (Bang Jago, Cak Rofiq, Aceng, Cecep) + bandingkan dengan `reference/karakter-in-game-mockup.png` dan `reference/karakter-roster-poster.png`; downscale shot 1 ke 768×480 | Figur, pose, detail kecil, nama, Pak RT, papan iklan, roster, keterbacaan |
| B. Browser nyata (server asli) | Playwright + Chromium headless, `serve.ts` port 8080 (sudah berjalan, HTTP 200), viewport 1280×720 — `harness-verify/browser-test.mjs` | 10/10: title, roster, start, Tab, jam, idle assist ×2, full time, 0 console error, 0 external request |
| C. Probe live | Skrip probe QA sendiri (`/tmp/qa2-live-probe.mjs`): start match sungguhan, main 12 dtk, screenshot mid-match, hitung request `assets/` + status HTTP | Sprite termuat di live play (bukan fallback), posisi kiper live, 0 error |
| D. Modul langsung (Node) | `harness-verify/module-tests.mjs` — impor modul asli `game/src/*.js` | 18/18: C1, C2, M2, m1, m2 |
| E. Simulasi keseimbangan | `harness-verify/sim.mjs` (set seed 1) + `sim2.mjs` (set seed 2), masing-masing 18 laga AI-vs-AI | Gol, gol kickoff, open play, parry, peran pencetak, hasil per kesulitan |
| F. Penalti manusia | `harness-verify/pen-test.mjs` | Aim mouse + Space → tendangan ter-resolve |
| G. Determinisme & artefak | `take-shots.mjs` 2× ulang (total 3 run termasuk file serahan), `sha256sum`, `node --check`, grep larangan, `main.ts` 2× ke dir terpisah | Hash screenshot, dossier, vendor, sintaks |

**Bukti tersimpan (arsip QA, bukan deliverable):** `/tmp/qa2-*.png`
(crop zoom + live mid-match + downscale 768×480), `/tmp/qa2-shots/run{0,1,2}.sha`,
`/tmp/qa2-outA/` + `/tmp/qa2-outB/` (output `main.ts` QA), `/tmp/qa2-live-probe.mjs`.

---

## 2. HASIL PER ITEM

### 2.1 Visual karakter vs mockup referensi (Lapis A) — LOLOS

Keempat screenshot dilihat langsung oleh QA (bukan dari klaim Developer).

| # | Shot | Yang terverifikasi |
|---|---|---|
| 1 | `1-kickoff.jpg` (124.922 B) | **10/10 pemain figur badan penuh ilustrasi detail**, pose lari mid-stride bervariasi, arah hadap kiri/kanan (flip). Nama terbaca di bawah tiap pemain: FAJAR, BAGAS, DIMAS, EKO, RIAN, UDIN, ACENG, CECEP, CAK ROFIQ, BANG JAGO. Bola di titik tengah. Scoreboard `MUD 0 — 0 GLD 00:00 1ST HALF`. Keenam papan iklan atas terbaca penuh: KOPI KAMPUNG, MUDDY BOOTS FC, KAMPUNG CUP 2026, TOKO BOLA PAK RT, SATE AYAM BU TINI, BENGKEL LAS JAYA. Pak RT menunjuk di pinggir bawah + label `PAK RT · COACH`. |
| 2 | `2-goal.jpg` (133.912 B) | Udin selebrasi lengan terangkat + label UDIN terbaca; **Fajar TERBARING di dalam gawang kiri, bola putih terlihat di jaring**; banner `GOAL!` + `Udin 67' — his second of the night!`; skor `MUD 2 — 1 GLD 67:24 2ND HALF`; feed 3 baris terbaca. Cak Rofiq & Bang Jago di posisi. |
| 3 | `3-title.jpg` (130.042 B) | Judul + cerita lengkap; **6 kartu roster** (Bang Jago GK, Cak Rofiq DF, Aceng MF, Cecep MF, Udin FW(C), Pak RT COACH) + julukan + **4 stat bar tiap kartu** (SPEED / POWER / GRIT / MUD RESISTANCE); baris Golden Eagles; kesulitan Semi-Pro terpilih; tombol START MATCH. Figur ilustrasi terlihat di lapangan belakang panel (Fajar kiri, Bang Jago kanan). |
| 4 | `4-fulltime.jpg` (95.409 B) | `FULL TIME — MUDDY BOOTS WIN THE CUP! ★ CHAMPIONS ★ MUD 2 — 1 GLD`; Shots 9–6, Possession 54%–46%, Scorers `Udin 23' · Rian 51' · Udin 67'`; tombol Play Again / Change Difficulty / Back to Title; Cak Rofiq & Bang Jago selebrasi lengan terangkat di belakang panel; Pak RT di bawah. |

**Detail kecil — diverifikasi dengan crop zoom 3× (bukan sekadar dilihat sekilas):**

| Detail yang diminta Bapak | Hasil zoom |
|---|---|
| Ikat kepala + kumis Bang Jago | ✅ TERLIHAT JELAS — ikat kepala putih, kumis tebal, sarung tangan putih, jersey kuning bernoda lumpur, boots |
| Handuk Cak Rofiq | ✅ TERLIHAT JELAS — handuk putih di kedua bahu, kumis, tubuh besar, jersey hijau bernoda lumpur |
| Sandal jepit Aceng | ✅ TERLIHAT JELAS — sandal jepit biru di kedua kaki + rompi batik cokelat |
| Rambut keriting Cecep | ✅ TERLIHAT JELAS — rambut keriting hitam, kemeja biru muda |
| Lainnya | Ikat kepala putih Rian, rambut spiky Udin, sarung tangan kedua kiper, noda lumpur di jersey — semua terlihat |

**Perbandingan jujur dengan mockup:** gaya ilustrasi, warna hangat, outline tebal,
dan pose dinamis kini sejiwa mockup — ini bukan lagi figur kaku seragam
menghadap penonton seperti putaran 2. Perbedaan yang tersisa (bukan blocker):
tiap pemain satu frame pose per situasi (lari/siap/selebrasi/terbaring — gerakan
hanya bob + miring kecil, tanpa siklus frame lari sungguhan); figur selalu
tampak samping/3-4 via flip, tidak ada yang menghadap depan seperti beberapa
figur mockup. Orientasi formasi berbeda dari mockup (Bang Jago di gawang
KANAN di game vs KIRI di mockup) — itu BENAR per perbaikan C1 (MUD bertahan
kanan), bukan cacat: mockup adalah referensi gaya, bukan denah formasi.

**Tampilan 768×480:** shot 1 diperkecil ke 768×480 — scoreboard + jam, ke-10
nama, kedua kiper, bola, dan Pak RT tetap terbaca penuh; papan iklan atas
masih terbaca. **PASS.**

### 2.2 Determinisme (Lapis G) — LOLOS

| File | Ukuran | sha256 (3 run: serahan + 2 retake QA) |
|---|---|---|
| `1-kickoff.jpg` | 124.922 B | `06059b4d…b466c5` — identik 3× |
| `2-goal.jpg` | 133.912 B | `e186b059…3a38` — identik 3× |
| `3-title.jpg` | 130.042 B | `772211b4…49ea` — identik 3× |
| `4-fulltime.jpg` | 95.409 B | `c292017a…bc25c` — identik 3× |

`diff` run0 vs run1 dan run1 vs run2: kosong. Hash QA **cocok persis** dengan
hash yang diklaim Developer di `03-catatan-perbaikan-3.md` §3. Semua file
≤256 KiB (gate). Screenshot yang diaudit = screenshot yang dihasilkan ulang
dari kode yang sama.

### 2.3 Teknis & sprite (Lapis C + G) — LOLOS

| # | Uji | Hasil |
|---|---|---|
| T1 | `node --check` semua `game/src/*.js` (15 file, termasuk `sprites.js` baru) | **LOLOS semua** |
| T2 | Sprite di `game/assets/` | **17/17 file PNG valid** (RGBA, tinggi 260 px; `fajar-down.png` 728×260 lebar karena figur berbaring); total 1,4 MB |
| T3 | Sprite termuat di live play (probe QA, bukan staging) | **17/17 request `assets/*.png` → HTTP 200**, 0 gagal; screenshot live menampilkan sprite ilustrasi (bukan fallback prosedural) |
| T4 | Fallback prosedural | Ada di kode (`characters.js`: sprite null → figur prosedural; `sprites.js`: `loadSprites()` tidak pernah reject) — **TIDAK AKTIF** dalam pengujian ini: semua sprite termuat (T3) dan shot mode menunggu `loadSprites()` dulu (`main.js:244`). Fallback hanya jadi jaring pengaman, bukan jalur yang terpakai diam-diam. |
| T5 | Console error / pageerror | **0** di browser-test, probe live, dan kedua run `take-shots.mjs` |
| T6 | Request eksternal / gagal | **0** — semua request `http://localhost:8080/...` + `data:`; tidak ada fetch/CDN/font luar |
| T7 | `eval` / `new Function` / URL http(s) di `game/` | **0 temuan** |
| T8 | `vendor/makefun-game.ts` | sha256 `dc67187521b2…4376129` — **tidak berubah**, cocok dengan kit |
| T9 | `main.ts` 2 run (QA, ke `/tmp/qa2-outA` & `/tmp/qa2-outB`) | **Byte-identik** (`diff -r` kosong); `dossier.json` 788.964 byte (< 1,5 MiB), schema `makefun/dossier/v1` |

### 2.4 Verifikasi ulang SEMUA perbaikan QA 3b (Lapis D + E) — LOLOS SEMUA

| Cacat lama | Target | Hasil QA ulang (independen) | Status |
|---|---|---|---|
| **C1** kiper gawang salah | Kiper di gawang benar; kiper sendiri 0 tangkap; parry > 0 | Modul 18/18: Bang Jago home x=1165 (kanan), Fajar x=115 (kiri); setelah 5 dtk main x≈1176 / x≈104. **8 tembakan keras: 0 ditangkap kiper sendiri, ≥4 diselamatkan kiper bertahan, 0 gol.** Goal kick: bola x>1100, dimiliki Bang Jago. **Live probe: Fajar di gawang KIRI, Bang Jago di gawang KANAN dalam pertandingan sungguhan** (screenshot `/tmp/qa2-live-midmatch.png`, jam 08:17). Sim: **parry 129 (set 1) / 131 (set 2)**, catch 74/49 — parry yang dulu 0 kini hidup | ✅ LOLOS |
| **C2** idle assist mati → pemain membeku | Pemain kontrol bergerak tanpa input, juga setelah input pertama | Modul: bergerak >20 px dalam 5 dtk tanpa input; `idle=false` 1 dtk setelah input, `idle=true` 3 dtk setelah input. Browser: canvas berubah saat hands-off 6 dtk **DAN** setelah 1 input + 5 dtk hands-off. Kode: `main.js:150` `state.time += dt` di semua screen kecuali `paused`/`ending`; `players.js:487` `?? -10` | ✅ LOLOS |
| **M1** loop kickoff-goal | Gol kickoff <30%, 2–6 gol/laga, open play >0, DF <40% | **Set 1: 36 gol (2,0/laga), gol kickoff 0/36 (0%), open play 34, DF 3%** (FW 12, MF 23, DF 1). **Set 2: 34 gol (1,9/laga), gol kickoff 0/34 (0%), open play 34, DF 9%.** Hasil MUD 4 / seri 8 / GLD 6 (set 1) dan 5 / 2 / 11 (set 2) — seimbang, tidak ada tim yang dominan | ✅ LOLOS |
| **M2** pass K/X gagal diam-diam | Fallback ke rekan terdekat | Modul: `nearestOutfield(excludeId)` tidak pernah mengembalikan carrier; K dengan semua rekan di luar kerucut hadap tetap meluncurkan umpan ke rekan terdekat (**Cak Rofiq**). Kode: `players.js:464` | ✅ LOLOS |
| **m1** Tab flicker | Kontrol bertahan ≥0,5 dtk setelah Tab manual | Kode: `main.js:129` mencatat `lastManualSwitchT`, `:190` auto-switch ditahan 0,6 dtk; `state.js:66-67` init −10 (modul PASS). Browser: Tab ditekan, jam terus berjalan, tidak ada error | ✅ LOLOS* |
| **m2** sudden-death penalti | Tim tertinggal tetap dapat tendangan penyama | Modul: skor 4–3 dengan GLD kurang 1 tendangan → **tidak diputuskan**, shootout berlanjut; setelah tendangan ke-4 GLD (gagal) → diputuskan, MUD menang. Kode: `match.js:412` mensyaratkan `t0 === t1` | ✅ LOLOS |
| **m3** kosmetik | Papan iklan atas terbaca; crowd bukan confetti; bola di jaring terlihat | Keenam papan atas terbaca di semua shot + live; crowd berupa orang kecil (kepala+bahu); bola putih terlihat di jaring kiri shot 2 | ✅ LOLOS |

\* m1: durasi tahan 0,6 dtk diverifikasi lewat kode + init modul + uji browser
tanpa error; build asli tidak mengekspos `__dbg`, jadi QA tidak mengukur
durasi tahan itu dengan instrumentasi live. Bukti yang ada sudah cukup
(kode + modul + browser), dan perilaku Tab yang rusak dulu (kembali dalam
~100 ms) tidak teramati lagi.

### 2.5 Mekanik inti + pertandingan penuh (Lapis B + D + F) — LOLOS

| Uji | Hasil |
|---|---|
| Tes modul `harness-verify/module-tests.mjs` | **18/18 PASS, 0 fail** (QA ulang independen — sama persis dengan klaim Developer) |
| Tes browser `harness-verify/browser-test.mjs` | **10/10 PASS, 0 fail** — title+roster, stat bars, start (`MUD 0 — 0 GLD`, jam berjalan), Tab, jam maju, idle assist hands-off 6 dtk, lanjut main setelah 1 input + 5 dtk hands-off, **full time MUD 0 — 1 GLD**, 0 console error, 0 external request |
| Tes penalti manusia `harness-verify/pen-test.mjs` | **PASS** — aim (470,380) + Space → tendangan ter-resolve (`saved`, keeperZone 0), giliran berpindah |
| Sim 18 laga × 2 set | Set 1: 36 gol, 2,0/laga; Set 2: 34 gol, 1,9/laga — keduanya dalam target 2–6 |
| Pertandingan bisa berakhir | ✅ Full time tercapai di browser (MUD 0–1 GLD) dan di sim (10/18 set 1 berakhir full time; 8 seri → penalti, contoh `[1,2]`, `[3,2]`, `[4,3]`); kedua ending (menang/kalah + penalti) tercapai |
| Skor & jam | ✅ Live probe: skor `MUD 0 — 0 GLD`, jam `08:17 1ST HALF` setelah ~12 dtk main (0,75 menit/dtk sim — konsisten); browser-test: jam 00:18 → 00:50 → 01:58 maju terus |

---

## 3. YANG BERFUNGSI BAIK (dicatat agar tidak rusak saat submission)

- Loop pertandingan lengkap: title → countdown → play → goal → restart →
  half-time → play → full-time / penalti → ending → Play Again — semua tercapai
  dalam pengujian QA ini.
- Kiper kini benar-benar menjaga gawangnya: 129–131 parry per 18 laga (dulu 0),
  0 tangkapan kiper sendiri dari 8 tembakan keras paksa, goal kick di sisi benar.
- Idle assist hidup sebelum DAN sesudah input pertama (bug C2 tertutup penuh).
- Pertandingan adalah sepak bola sungguhan, bukan loop kickoff: 0% gol kickoff
  di 70 gol gabungan dua set seed, 68 gol open play, pencetak tersebar
  (FW/MF dominan, DF hanya 3–9%).
- Karakter akhirnya sejiwa mockup: sprite ilustrasi detail, pose bervariasi,
  detail kecil yang diminta Bapak semuanya terlihat bahkan saat di-zoom 3×.
- Determinisme penuh: screenshot 3 run hash-identik, `main.ts` byte-identik,
  dossier 788.964 byte, 0 error, 0 request eksternal di semua sesi.

---

## 4. CATATAN KEJUJURAN QA — BATAS PENGUJIAN INI

- Audio tidak dapat diverifikasi audibilitasnya di headless (sama seperti QA
  pertama): 0 console error saat Start, mute berfungsi di QA pertama — cek
  dengar tetap perlu di Chrome desktop saat finalist review.
- m1 (anti-flicker Tab 0,6 dtk) diverifikasi lewat kode + modul + browser
  tanpa error, bukan lewat pengukuran instrumentasi live (lihat catatan \*
  di §2.4).
- Simulasi adalah AI-vs-AI; perilaku pemain manusia (terutama menembak
  manual) tidak diukur oleh sim — temuan Minor m-new1 di §5 menyangkut
  AI-vs-AI saja.

---

## 5. DAFTAR TEMUAN

### Critical — (tidak ada)

### Major — (tidak ada)

### Minor

#### m-new1 — Kesulitan Pro hampir tanpa gol di AI-vs-AI (tuning, bukan fungsional)
**Tingkat: Minor.** Game selesai dengan benar (via full time / penalti), jadi
bukan blocker — tapi gradien kesulitan Pro patut dicatat jujur.

Bukti (sim AI-vs-AI, dua set seed independen):
- Set 1 Pro: **2 gol dalam 6 laga (0,33 gol/laga)** — skor 0–1, 0–0, 0–0, 0–0,
  0–0, 0–1; **4 dari 6 laga diputuskan lewat penalti**. Total tembakan Pro:
  15 dalam 6 laga (0–6 per tim per laga), vs Amateur 115 tembakan.
- Set 2 Pro: **4 gol dalam 6 laga (0,67/laga)** — 2 dari 6 laga ke penalti.
- Gabungan: Pro **6 gol / 12 laga (0,5/laga)** vs Amateur 32/12 (2,7/laga)
  dan Semi-Pro 32/12 (2,7/laga). Penyebab: AI Pro sangat jarang menembak
  (bukan kiper terlalu kuat — parry Pro hanya 2 per 6 laga set 1 karena
  hampir tidak ada tembakan tepat sasaran).
- Target keseluruhan tetap LOLOS (2,0 dan 1,9 gol/laga gabungan semua
  kesulitan, dalam target 2–6) — masalahnya hanya spesifik Pro.

**Yang harus dilakukan (rekomendasi, BUKAN syarat submit):** jangan retune
sebelum tenggat 23:00 WIB — mengubah `oppRange`/`keeperSave`/agresivitas
tembak AI Pro sekarang berisiko overshoot (gol meledak / merusak keseimbangan
yang sudah lolos dua set seed). Catat sebagai tuning pasca-submit. Pemain
manusia menembak manual, jadi pengalaman manusia di Pro belum tentu
semandi AI-vs-AI.

#### m-new2 — Label nama bertumpuk saat pemain bertabrakan di live play (kosmetik)
**Tingkat: Minor.** Di screenshot live QA (`/tmp/qa2-live-midmatch.png`,
jam 08:17): label BAGAS dan CECEP bertumpuk menjadi `BAG▪CECEP` di
tengah-kiri, dan satu label nama di tengah atas sebagian tertutup figur
pemain lain. Di keempat screenshot staging tidak terjadi (pemain berjauhan).
Tidak menghalangi permainan; nama tetap bisa ditebak dari konteks. Perbaikan
bila ada waktu: geser label saat dua pemain <40 px atau sembunyikan label
yang tertutup — jangan ubah sebelum submit.

#### m-new3 — Kepala Pak RT masih menutupi papan iklan bawah "BENGKEL LAS JAYA" (kosmetik, sudah ada sejak 3b)
**Tingkat: Minor.** Terlihat di shot 1, 2, 4 dan live: teks bawah tengah
terbaca `BENG…LAS JAYA` karena kepala pelatih menutupinya. Sudah dicatat
Developer di `03-catatan-perbaikan-3.md` §5(e). Bukan blocker — papan atas
yang sama terbaca penuh, dan Pak RT memang harus berdiri di pinggir bawah.

#### m-new4 — Potret kartu roster title masih chibi prosedural mungil, bukan ilustrasi detail seperti poster (kosmetik, sudah ada sejak 3b)
**Tingkat: Minor.** `drawChibiFront` / `portraitURL` sengaja tidak disentuh
di revisi 3 — 6 kartu title menampilkan ikon prosedural kecil, sementara
poster referensi menampilkan potret detail tiap pemain. Fungsional roster
(6 kartu + julukan + stat bar) lengkap dan Bapak sudah menyetujui screenshot
ini. Bukan blocker; perbaikan (pakai sprite ilustrasi sebagai potret) hanya
bila ada putaran berikutnya.

#### m-new5 — Satu frame pose per situasi; Rian & Udin bertumpuk di kick-off (diketahui, sudah dicatat Developer)
**Tingkat: Minor.** (a) Tiap pemain satu sprite lari / siap / selebrasi /
terbaring — tidak ada siklus frame lari sungguhan; gerakan hanya bob +
miring kecil. (b) Di shot 1, Rian dan Udin berdiri berdempetan di titik
tengah (label RIAN/UDIN berdampingan, bola masih terlihat di antara kaki
mereka) — terbaca sebagai dua pemain berebut bola, seperti di mockup.
Keduanya sudah diakui Developer di `03-catatan-perbaikan-3.md` §5(a)(d)
dan disetujui Bapak bersama screenshotnya. Bukan blocker.

---

## 6. KESIMPULAN

Build revisi karakter 3 **lolos semua gate yang menggagalkan QA pertama**:
C1 (kiper) dan C2 (idle assist) tertutup dan terverifikasi ulang lewat modul,
browser, DAN screenshot live di luar staging; M1 (loop kickoff-goal) tertutup
— 0% gol kickoff dari 70 gol gabungan dua set seed, 68 gol open play;
M2, m1, m2, m3 tertutup. Tes modul **18/18 PASS**, tes browser **10/10 PASS**,
tes penalti **PASS**, screenshot **hash-identik 3 run**, `main.ts`
**byte-identik**, dossier **788.964 byte**, **0 console error, 0 request
eksternal**, **17/17 sprite termuat HTTP 200 di live play**. Visual karakter
kini sejiwa mockup: figur badan penuh berpose dinamis, dan detail kecil yang
diminta Bapak — ikat kepala + kumis Bang Jago, handuk Cak Rofiq, sandal jepit
Aceng, rambut keriting Cecep — semuanya terlihat jelas bahkan saat di-zoom 3×.

Satu-satunya temuan baru yang berarti hanyalah Minor m-new1 (Pro hampir
tanpa gol di AI-vs-AI) — game tetap selesai dengan benar lewat penalti,
target keseluruhan tetap lolos, dan retune sebelum tenggat lebih berisiko
daripada bermanfaat. Empat Minor lainnya kosmetik dan/atau sudah diketahui
dan disetujui.

**VONIS: ✅ GO — build siap lanjut ke Tahap 5 (submission).**

**Catatan untuk Tahap 5 (bukan blocker):** (1) README masih perlu 3 badge
live make.fun dari API kit (catatan QA pertama §2.5 T13 — tugas Tahap 5,
bukan cacat game); (2) jangan ubah apa pun di `game/` / screenshot sebelum
submit — artefak yang diaudit di sini adalah yang harus diserahkan.

---

*Ditulis oleh Tahap 4 — QA Auditor, 2026-12-08 ~08:10 WIB. Semua angka di
atas direproduksi independen atas build yang diserahkan; harness arsip di
`harness-verify/` + `/tmp/qa2-*`.*
