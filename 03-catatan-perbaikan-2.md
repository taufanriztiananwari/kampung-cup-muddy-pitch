# 03 — Catatan Perbaikan 2 (Putaran Revisi Karakter 2)

**Bounty:** Make the best soccer game — "KAMPUNG CUP — Underdogs of the Muddy Pitch"
**Tanggal:** 2026-12-08 (putaran revisi 2 setelah Bapak menolak screenshot putaran 3b)
**Dasar:** instruksi pengguna 2026-12-08 07:03 WIB ("karakternya seperti yg saya kirim") + REVISI-KARAKTER.md §8
**Status:** karakter digambar ulang menjadi figur badan penuh + papan iklan atas diperbaiki; semua temuan QA putaran 3b dipertahankan dan diuji ulang. **STOP di sini per REVIEW GATE (06:45 WIB):** QA ulang (Tahap 4) dan Tahap 5 hanya jalan setelah Bapak menyetujui 4 screenshot baru.

---

## 1. Masalah putaran 3b

Putaran 3b menggambar pemain sebagai **cakram top-down** (lingkaran jersey + kepala kecil di atasnya) dengan nama di bawah. Ayu menilai jujur di laporan ke Bapak: masih token bundar kecil berwajah + nama, BUKAN figur badan penuh seperti mockup referensi. Bapak menolak ("Minta revisi lagi") dan menegaskan karakter harus seperti dua gambar yang ia kirim.

## 2. Yang diubah

### 2.1 Figur chibi badan penuh (`game/src/characters.js`)
- `drawChibiTop` ditulis ulang total. Pemain kini digambar sebagai **figur kartun 3/4 yang berdiri**: kepala + rambut/gaya khas + wajah, jersey + trim, celana, dua kaki dengan **siklus lari** (langkah berayun + badan naik-turun kecil), sepatu, bayangan elips di kaki, nama di bawah kaki.
- Skala `(look.size || 1) × 1,12` → ~72 px pemain biasa, ~82 px kiper Bang Jago & Cak Rofiq (size 1,15) — sebanding dengan figur di mockup referensi (~70–90 px pada 1280×720).
- Figur menghadap kiri/kanan mengikuti `p.face` (flip horizontal); lengan berayun berlawanan dengan kaki di sisi yang sama; saat merayakan (`celebrate`) kedua lengan terangkat.
- Ciri khas tiap karakter dipertahankan dan kini terlihat dari lapangan: Bang Jago kuning + ikat kepala + sarung tangan putih, Cak Rofiq hijau no. 4 + handuk putih di bahu, Udin merah + rambut spiky, Aceng rompi batik + sepatu flip-flop biru, Cecep biru + rambut keriting. Golden Eagles tetap biru (Fajar, Bagas, Dimas, Eko, Rian). Pak RT tetap pelatih di pinggir lapangan (tidak berubah).
- Siklus lari digerakkan oleh **jarak yang benar-benar ditempuh antar render** (cache render `_rx/_ry/_run/_spd` pada objek pemain): pemain diam → pose berdiri netral; pemain bergerak → langkah berayun. Staging screenshot yang membeku merender pose netral sehingga screenshot tetap deterministik.
- Kiper yang jatuh (`down > 0`, dive/parry): seluruh figur digambar terbaring (rotasi 1,35 rad) — bukan lagi elips jersey.
- Ring emas pemain kontrol kini elips di kaki + panah emas di atas kepala (sebelumnya cincin mengelilingi cakram).
- Nomor punggung TIDAK digambar di lapangan (mockup juga tidak menampilkan nomor di jersey) — identitas pemain dari nama di bawah kaki.
- Helper lama `hairCap` / `hairExtrasTop` / `accessoryTop` (khusus cakram top-down) dihapus; diganti `drawHeadPitch` (kepala + gaya rambut + wajah, fitur sama seperti potret roster) dan `drawPitchFigure` (badan). `drawChibiFront`, `drawNameLabel`, dan `portraitURL` **tidak disentuh** — layar judul/roster tidak berubah.

### 2.2 Papan iklan atas (`game/src/pitch.js`)
- Akar masalah ganda: (a) papan lama lebar tetap 100 px padahal label seperti 'KAMPUNG CUP 2026' butuh ~115 px → teks bertumpuk; (b) baris tengah sempat dicoba di putaran ini tapi tertutup stamina bar DOM.
- Posisi HUD diukur langsung di browser headless: scoreboard x 361..919 (bawah y 77), stamina x 530..750 (y 83..93), HUD bawah y 93; lapangan mulai y 100.
- Perbaikan akhir: **dua klaster terukur** — klaster kiri (3 papan pertama) rata kanan ke x 520, klaster kanan (3 papan terakhir) rata kiri dari x 760; tiap papan selebar teks + padding 16 px, jeda 12 px, tinggi 10 px di y 89..99. Keenam label kini terbaca penuh tanpa bersentuhan dan tanpa tertutup HUD.
- Papan iklan bawah tidak diubah (sudah terbaca).

### 2.3 Penyesuaian render (`game/src/pitch.js`)
- Urutan gambar pemain diurutkan per kedalaman (y naik) supaya figur yang lebih depan menutupi figur di belakangnya — penting karena figur kini tinggi (~72 px), bukan cakram 26 px.
- Charge bar dipindah dari `p.y - 34` ke `p.y - 82` (di atas kepala figur).

### 2.4 Yang TIDAK berubah
- Semua perbaikan QA putaran 3b dipertahankan tanpa sentuhan: C1 (kiper jaga gawang benar), C2 (idle assist), M1 (tanpa loop kickoff-goal), M2 (pass fallback), m1 (Tab flicker), m2 (sudden-death penalti), m3 (kosmetik). Aturan main, skor, jam pertandingan, state machine, fisika bola, struktur dossier/main.ts tidak berubah. Game tetap self-contained, 0 external request. `vendor/makefun-game.ts` tidak disentuh.

## 3. Hasil uji ulang

| Uji | Hasil | Status |
|---|---|---|
| Tes modul (`harness-verify/module-tests.mjs`) | **18/18 PASS** | LOLOS |
| Sim 18 laga AI-vs-AI (`harness-verify/sim.mjs`) | 36 gol (2,0/laga), gol kickoff 0/36 (0%), gol open play 34, parry 129, DF 3%, MUD 4 / seri 8 / GLD 6 | LOLOS, identik dengan 3b |
| Tes penalti manusia (`harness-verify/pen-test.mjs`) | aim + Space ter-resolve | PASS |
| Tes browser Playwright (`harness-verify/browser-test.mjs`) | **10/10 PASS** — judul/roster, start, Tab, jam, idle assist, full time MUD 2–1 GLD, **0 console error, 0 external request** | LOLOS |
| Screenshot (`take-shots.mjs`, 2 run) | **hash-identik** (deterministik), semua ≤256 KiB | LOLOS |

Hash run final:
- `1-kickoff.jpg` 110.362 byte — `dcec726a6a5aaa8c2ab87b2f2e55df3dd6e40725667902cd128a4b81b6735b0b`
- `2-goal.jpg` 120.761 byte — `8420c5352af795bf952d986163a38d99aff274c0f3274de2530470f3ccf0f11d`
- `3-title.jpg` 128.163 byte — `5934bea58ae3f575b8055e3d1efb38788612856df15cd070682099c35e4b5c24`
- `4-fulltime.jpg` 92.423 byte — `120ff2f67e89225979618c6d5fb3bd81c30ebf27155879d42f7e74305413fb06`

`node --check` semua `game/src/*.js` lolos. Harness uji disalin dari `/tmp/fix-verify/` ke `harness-verify/` di workspace agar tidak hilang bila `/tmp` dibersihkan.

## 4. Verifikasi visual (oleh Developer, membandingkan langsung dengan mockup)

- **Kick-off:** ke-10 pemain kini figur badan penuh yang terbaca — kepala, jersey warna tim, celana, kaki, sepatu; Bang Jago (kuning, ikat kepala) di gawang kanan, Cak Rofiq (hijau + handuk putih) di tengah kanan, Udin (merah, panah emas di atas kepala = pemain kontrol) di titik tengah bersama Rian; nama di bawah tiap pemain terbaca; Pak RT di pinggir bawah sebagai pelatih; papan iklan atas keenam label terbaca penuh.
- **Goal:** Udin merayakan dengan kedua lengan terangkat; kiper Fajar terbaring di dalam gawang kiri, bola di jaring; banner GOAL! + feed tiga baris; Cak Rofiq dan Bang Jago tetap di posisi.
- **Title:** tidak berubah dari putaran 3b (sudah bagus) — 6 kartu roster + julukan + stat bar; figur baru terlihat di lapangan belakang panel.
- **Full time:** panel kemenangan MUD 2–1 + statistik; Cak Rofiq dan Bang Jago merayakan (lengan terangkat) di belakang panel; Pak RT di bawah.

## 5. Penilaian jujur & keterbatasan

- **Yang tercapai:** figur di lapangan kini benar-benar badan penuh dan menyerupai gaya mockup (kepala, badan, jersey, celana, pose). Perbedaan utama dengan mockup: (a) figur mockup digambar tangan/AI dengan detail lebih kaya (lipatan baju, ekspresi bervariasi, pose lari yang lebih dinamis) — versi prosedural Canvas ini lebih sederhana dan bergaya ikonik; (b) figur di sini selalu menghadap penonton (depan), hanya di-flip kiri/kanan — sedangkan di mockup beberapa pemain tampak 3/4 menyamping; (c) pada ukuran ~72 px, detail kecil seperti sandal jepit Aceng dan handuk Cak Rofiq terlihat tapi halus.
- **Catatan kecil yang tersisa (bukan blocker):** kepala Pak RT sedikit menutupi teks papan iklan bawah "BENGKEL LAS JAYA" di tengah bawah — sudah ada sejak putaran 3b, di luar lingkup revisi ini. Bendera-bendera kecil (bunting) di atas lapangan adalah dekorasi statis yang juga ada di mockup.

## 6. File yang diubah

- `game/src/characters.js` — `drawChibiTop` ditulis ulang; helper baru `drawHeadPitch`, `drawPitchFigure`, `roundRectPath`; helper cakram lama dihapus.
- `game/src/pitch.js` — papan iklan atas (dua klaster terukur), charge bar, urutan gambar pemain.
- `REVISI-KARAKTER.md` — tambah §8 Putaran 2.
- Baru: `03-catatan-perbaikan-2.md` (file ini), `harness-verify/` (salinan harness uji dari `/tmp/fix-verify/`).
- **Tidak diubah:** `game/src/data.js`, `state.js`, `ball.js`, `players.js`, `main.js`, `match.js`, `ui.js`, `shots.js`, `config.js`, `game/index.html`, `vendor/makefun-game.ts`, aturan main, skor, jam pertandingan.
