# 03 — Catatan Perbaikan 3 (Putaran Revisi Karakter 3)

**Bounty:** Make the best soccer game — "KAMPUNG CUP — Underdogs of the Muddy Pitch"
**Tanggal:** 2026-12-08 (putaran revisi 3 setelah Bapak menolak figur prosedural putaran 2)
**Dasar:** instruksi pengguna 2026-12-08 07:14 WIB ("seperti ini loh kalian ngerti tidak. kenapa berbeda, dan sangat kaku" + "detail kecil itu penting") + REVISI-KARAKTER.md §9
**Status:** karakter diganti dari figur prosedural Canvas menjadi **sprite ilustrasi detail** yang di-generate sesuai mockup; semua temuan QA putaran 3b dipertahankan dan diuji ulang. **STOP di sini per REVIEW GATE (06:45 WIB):** QA ulang (Tahap 4) dan Tahap 5 hanya jalan setelah Bapak menyetujui 4 screenshot baru.

---

## 1. Masalah putaran 2

Putaran 2 menggambar pemain sebagai **figur chibi prosedural Canvas** (bentuk-bentuk kode: lingkaran, persegi, garis). Hasilnya badan penuh, tetapi Bapak menolak: semua figur menghadap penonton, pose berdiri yang sama, tanpa detail — kaku dan berbeda dari mockup referensi. Akar masalah: bentuk kode sederhana tidak bisa menghasilkan ilustrasi detail (lipatan baju, ekspresi, pose dinamis yang bervariasi). **Pendekatan diubah total: karakter harus berupa ILUSTRASI, bukan bentuk kode.**

## 2. Yang diubah

### 2.1 Sprite ilustrasi di-generate (4 lembar, 17 sprite)

- 4 lembar sprite di-generate dengan gaya ilustrasi **persis mockup referensi** (warna hangat, outline tebal, wajah berekspresi, nuansa lapangan kampung berlumpur), tiap figur di atas **latar magenta rata #FF00FF** tanpa gradien/scenery/bayangan/teks/bola:
  - `sprites-raw/media-generation-sheet-muddy-run-…png` (2736×912): Cak Rofiq (hijau, handuk, kumis), Aceng (rompi batik, sandal jepit), Cecep (keriting, biru muda), Udin (merah, spiky) — lari ke kanan.
  - `sprites-raw/media-generation-sheet-eagles-run-…png` (3024×720): Bagas, Dimas, Eko, Rian — navy + trim emas, bernoda lumpur, lari ke kanan; Rian berikat kepala putih.
  - `sprites-raw/media-generation-sheet-specials-…png` (3200×800): Bang Jago siap (kuning, ikat kepala, kumis, sarung tangan, boot), Fajar siap (navy, sarung tangan), Udin selebrasi (lengan terangkat), Fajar terbaring (berbaring menyamping, wajah sedih), Pak RT pelatih (topi, kumis, jaket kuning, menunjuk).
  - `sprites-raw/media-generation-sheet-muddy-celebrate-…png` (2864×784): Bang Jago, Cak Rofiq, Aceng, Cecep selebrasi, lengan terangkat.
- Empat panggilan image generation dipakai habis (3 lembar + 1 lembar selebrasi) — tidak ada lagi panggilan tersisa untuk putaran ini; perbaikan lanjutan harus memakai sprite yang sudah ada atau kode.

### 2.2 Pemotongan sprite (`tools/split-sprites.py`, baru)

- Latar magenta dihapus dengan **deteksi hue** (piksel latar = R−G>50 DAN B−G>50 DAN R>90 DAN B>90) — menangkap juga bayangan tanah ungu gelap (177,26,168) yang lolos dari tes magenta sederhana; tidak ada warna figur yang lolos tes ini.
- Pemisahan figur dengan **connected-component (scipy.ndimage.label)**: tiap figur = satu komponen besar; komponen kecil di dekatnya (percikan lumpur) digabung ke figur terdekat dalam 90 px. Metode profil kolom (dipakai awal) GAGAL karena anggota badan melintasi celah antar figur dan kiper terbaring mengalahkan metode kolom.
- **Keep-mask per figur** (perbaikan terakhir): crop sebuah figur hanya mempertahankan piksel dari komponen figur itu sendiri (`np.isin` pada label crop), sehingga piksel figur tetangga yang tumpang tindih di dalam kotak crop (mis. kepalan Rofiq di crop Aceng) tidak ikut.
- Output: **17 sprite PNG transparan di `game/assets/` (total 1,4 MB)**, semua tinggi 260 px: `rofiq, aceng, cecep, udin-run, bagas, dimas, eko, rian, jago-ready, fajar-ready, udin-celebrate, fajar-down (728×260, figur berbaring lebar), pakrt, jago-celebrate, rofiq-celebrate, aceng-celebrate, cecep-celebrate`. Contact sheet tiap lembar di `sprites-raw/_contact-*.png` — keempatnya diperiksa visual dan bersih (figur utuh, tanpa sisa magenta, tanpa potongan tetangga).

### 2.3 Integrasi ke game

- **`game/src/sprites.js` (baru):** daftar file sprite, `loadSprites()` (Promise; per-gambar timeout 5 detik + `img.decode()`; tidak pernah reject — gambar gagal dimuat cukup tidak masuk cache), `getSprite(key)`, `spritesReady()`. Node-safe: tanpa `Image`/`document` langsung resolve kosong (tes modul tidak mengimpor file ini).
- **`game/src/characters.js`:** `drawChibiTop` ditulis ulang — sprite ilustrasi dipakai bila sudah dimuat, figur prosedural putaran 2 dipertahankan sebagai **fallback** (jadi pemain tidak pernah hilang saat sprite masih dimuat). Pemetaan per pemain + situasi (`spriteKeyFor`): lari per nama; kiper → `jago-ready`/`fajar-ready`; selebrasi → sprite selebrasi per nama (Eagles tanpa sprite selebrasi memakai sprite lari); jatuh (`down`) → `fajar-down` khusus, kiper lain memakai sprite siap yang dirotasi ~77°. Figur ~96 px (pemain biasa) / ~110 px (size 1,15: kiper & Cak Rofiq) — sebanding dengan mockup (~90–130 px). Flip horizontal mengikuti `p.face`; bob + miring kecil digerakkan jarak tempuh seperti putaran 2; ring emas di kaki + panah di atas kepala dipertahankan (panah kini di `-(tinggi+8..20)`); nama tetap di bawah kaki; bayangan elips di kaki. `drawChibiFront`, `drawNameLabel`, `portraitURL` **tidak disentuh** — layar judul/roster dan adegan penalti tetap prosedural.
- **`game/src/pitch.js`:** `drawCoach` memakai sprite `pakrt` (tinggi 100 px, kaki di y 652, sudah menunjuk) dengan fallback prosedural; charge bar naik ke `p.y - 96·size - 26` (di atas kepala sprite).
- **`game/src/main.js`:** mode shot `await loadSprites()` sebelum render (screenshot selalu menampilkan sprite, bukan fallback); mode live memuat di latar belakang.
- **`game/src/shots.js`:** staging `stageGoal` — Udin selebrasi digeser (300,330) → (285,315) supaya tidak tertutup Bagas dan label "UDIN" terbaca.
- **Tidak diubah:** `data.js`, `state.js`, `ball.js`, `players.js`, `match.js`, `ui.js`, `config.js`, `game/index.html`, `vendor/makefun-game.ts`, aturan main, skor, jam pertandingan, state machine, fisika bola. Game tetap self-contained: 17 PNG lokal disajikan dari localhost:8080, **0 external request**.

## 3. Hasil uji ulang

| Uji | Hasil | Status |
|---|---|---|
| `node --check` semua `game/src/*.js` | lolos | LOLOS |
| Tes modul (`harness-verify/module-tests.mjs`) | **18/18 PASS** | LOLOS |
| Sim 18 laga AI-vs-AI (`harness-verify/sim.mjs`) | 36 gol (2,0/laga), gol kickoff 0/36 (0%), gol open play 34, parry 129, DF 3%, MUD 4 / seri 8 / GLD 6 | LOLOS, identik dengan 3b/putaran 2 |
| Tes penalti manusia (`harness-verify/pen-test.mjs`) | aim + Space ter-resolve | PASS |
| Tes browser Playwright (`harness-verify/browser-test.mjs`) | **10/10 PASS** — judul/roster, start, Tab, jam, idle assist, full time MUD 2–3 GLD, **0 console error, 0 external request** | LOLOS |
| Screenshot (`take-shots.mjs`, 2 run) | **hash-identik** (deterministik), semua ≤256 KiB | LOLOS |

Hash run final:
- `1-kickoff.jpg` 124.922 byte — `06059b4d8fdcdac3e7fac7448da94a4f746bfdb4f91234125f0bf644c8b466c5`
- `2-goal.jpg` 133.912 byte — `e186b0590d6a99d907c1f16e1445434a848a492d32f5919f52e64a32713d3a38`
- `3-title.jpg` 130.042 byte — `772211b440b98ea2fb5b3803d194f272acd861a808d8e746b085e53fe7cd49ea`
- `4-fulltime.jpg` 95.409 byte — `c292017a6e2b06a4dabaeebe7e4bfbc17bb2a510defb1efc18f90bb66abbc25c`

## 4. Verifikasi visual (oleh Developer, membandingkan langsung dengan mockup)

- **Kick-off:** ke-10 pemain kini ilustrasi detail gaya mockup — pose lari mid-stride yang bervariasi, arah hadap kiri/kanan (flip), wajah berekspresi, bentuk tubuh berbeda (Cak Rofiq besar, Bang Jago kekar). Detail kecil TERLIHAT: ikat kepala + kumis Bang Jago, handuk putih Cak Rofiq, sandal jepit biru Aceng (kaki belakang + depan), rambut keriting Cecep, rambut spiky Udin, ikat kepala putih Rian, sarung tangan kedua kiper, noda lumpur di jersey. Nama di bawah tiap pemain terbaca; bola di titik tengah; Pak RT menunjuk dari pinggir bawah; keenam papan iklan atas terbaca penuh.
- **Goal:** Udin selebrasi lengan terangkat, sepenuhnya terlihat dengan label "UDIN" terbaca; Fajar TERBARING di dalam gawang kiri dengan bola di jaring; banner GOAL! + feed tiga baris; Cak Rofiq dan Bang Jago tetap di posisi.
- **Title:** tidak berubah (sudah bagus) — 6 kartu roster + julukan + stat bar; figur ilustrasi baru terlihat di lapangan belakang panel (Fajar di gawang kiri, Bang Jago di gawang kanan).
- **Full time:** panel kemenangan MUD 2–1 + statistik; Cak Rofiq dan Bang Jago selebrasi (lengan terangkat) di belakang panel; Pak RT di bawah.

## 5. Penilaian jujur & keterbatasan

- **Yang tercapai:** ini pertama kalinya tampilan in-game benar-benar sejiwa mockup — gaya ilustrasi yang sama, pose dinamis yang bervariasi, detail kecil yang diminta Bapak semuanya terlihat (ikat kepala, kumis, handuk, rompi batik, sandal jepit, rambut keriting, sarung tangan, noda lumpur). Tidak ada lagi figur kaku yang seragam menghadap penonton.
- **Yang masih kurang dibanding mockup (jujur):**
  - (a) Figur masih **satu frame pose per situasi** (lari / siap / selebrasi / terbaring) — tidak ada siklus frame lari yang sebenarnya; gerakan hanya bob + miring kecil. Di mockup tiap pemain punya pose uniknya sendiri; di sini 8 pemain lapangan berbagi 8 sprite lari yang berbeda-beda, jadi variasinya sudah ada, tapi satu pemain tidak berganti pose saat berlari.
  - (b) Figur selalu menghadap kiri/kanan via flip (tampak samping/3/4) — tidak ada yang menghadap depan/belakang seperti beberapa figur di mockup.
  - (c) Nomor tidak digambar di jersey lapangan (mockup juga tidak menampilkan nomor di jersey) — identitas dari nama di bawah kaki.
  - (d) Rian dan Udin di titik kick-off sedikit bertumpuk (formasi kick-off menempatkan keduanya 65 px dari bola) — terbaca sebagai dua pemain berebut di titik tengah, seperti di mockup, dan bola tetap terlihat di antara kaki mereka.
  - (e) Kepala Pak RT masih sedikit menutupi teks papan iklan bawah "BENGKEL LAS JAYA" di tengah bawah — sudah ada sejak putaran 3b; sprite pelatih kini lebih tinggi (100 px) sehingga menutup sedikit lebih banyak. Bukan blocker, tapi dicatat.
- **Catatan:** keempat panggilan image generation sudah habis dipakai — bila Bapak minta perubahan karakter lagi, perbaikan harus memakai sprite yang sudah ada atau kode (mis. pose baru tidak bisa di-generate lagi di putaran ini).

## 6. File yang diubah / dibuat

- Baru: `game/src/sprites.js`, `game/assets/*.png` (17 sprite), `tools/split-sprites.py`, `sprites-raw/_contact-*.png`, `03-catatan-perbaikan-3.md` (file ini).
- Diubah: `game/src/characters.js` (drawChibiTop + spriteKeyFor), `game/src/pitch.js` (drawCoach, charge bar), `game/src/main.js` (loadSprites), `game/src/shots.js` (posisi Udin di stageGoal), `REVISI-KARAKTER.md` (§9 Putaran 3).
- **Tidak diubah:** `game/src/data.js`, `state.js`, `ball.js`, `players.js`, `match.js`, `ui.js`, `config.js`, `game/index.html`, `vendor/makefun-game.ts`, aturan main, skor, jam pertandingan.
