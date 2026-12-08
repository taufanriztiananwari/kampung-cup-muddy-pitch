# 01 — SPESIFIKASI ANALYST (Tahap 1 dari 5)
## Bounty make.fun: "Make the best soccer game"

| Item | Isi |
|---|---|
| Bounty | Make the best soccer game |
| Slug | `best-soccer-game-20261207-1600` |
| URL bounty | https://make.fun/bounty/best-soccer-game-20261207-1600 |
| Status saat verifikasi | `open` — diverifikasi dari halaman resmi make.fun, **8 Des 2026 05:48 WIB** (22:48 UTC 7 Des) oleh Scout |
| Dokumen ini | Tahap 1 — ANALISIS & SPESIFIKASI ONLY. Bukan kode. |

> **Catatan jujur soal verifikasi:** angka hadiah, tenggat, dan brief di bawah ini
> berasal dari pembacaan halaman bounty oleh Scout (8 Des 2026 05:48 WIB) dan
> diteruskan ke tahap ini lewat prompt pembuka. Tahap ini **tidak mengunduh kit
> soccer** (larangan tugas) dan tidak membaca ulang requirements JSON bounty
> ini. Yang **sudah** dibaca langsung oleh Analyst: `RULES.txt` kit lokal proyek
> Space Exploration (`~/workspace/makefun-space-exploration/kit/.../RULES.txt`,
> program/v1) — aturan gate/dossier/judge di §6 di bawah diambil dari sana dan
> berlaku untuk keluarga bounty program/v1 yang sama. **Tahap 2 (Architect)
> wajib** menyesuaikan butir yang spesifik-soccer (teks kriteria judge, jam
> buka kompetisi, detail `competition.yaml`) dari kit lokal yang sudah ada di
> workspace — JANGAN mengunduh kit baru dari internet.

---

## 0. HASIL VERIFIKASI — BIAYA MASUK: $0 ✅ LANJUT

**Keputusan: GRATIS, pipeline BOLEH lanjut.** Bukti dari halaman resmi (Scout,
8 Des 2026 05:48 WIB):

1. Halaman bounty **tidak menampilkan biaya masuk sama sekali** — tidak ada teks
   "Entry fee", tidak ada tombol bayar.
2. Brief halaman menyebut hadiah $100 dengan 50 tempat dibayar dan **tidak ada
   entry fee tercantum**.
3. Aturan permanen Bapak ("HANYA bounty $0") terpenuhi. **Jangan membayar apa
   pun. Jangan sentuh dompet Solana. Jangan minta kredensial/seed phrase.**

Akun: **Taufan R A (@taufan-r-a)**, wallet Solana
`2fdEvMjtH2VqeBfw9jbgcbV3YC82TvT44DEVKmhP9nvN` — **saldo KOSONG**, hanya dipakai
untuk penandatanganan entry di Tahap 5, bukan untuk pembayaran.

---

## 1. OBJECTIVE

Bangun **game sepak bola arcade 5v5 yang lengkap, orisinal, dan bisa dimainkan
offline di browser desktop dari file statisnya sendiri** — tanpa satu pun
network request — dimainkan dengan keyboard + mouse.

**Inti yang harus terlihat di screenshot** (ini yang dinilai juri — lihat §4):
- a pitch (lapangan),
- two goals (dua gawang),
- two teams (dua tim),
- a ball (bola),
- a scoreboard (papan skor),
- a clock (jam pertandingan),
- a match that can end (pertandingan yang bisa berakhir — ada peluit akhir
  dan layar hasil).

**Satu kalimat positioning (untuk Tahap 2/3):** game harus langsung terbaca
sebagai "pertandingan sepak bola yang seru dan lengkap" dalam SATU screenshot
pertama — karena juri AI membandingkan game dua-dua **berdasarkan screenshot +
outline source**, bukan dengan memainkannya lama. Shot #1 harus memuat keenam
elemen wajib sekaligus dalam satu frame yang enak dilihat.

---

## 2. HADIAH & PEMBAGIAN (terverifikasi dari halaman bounty, 8 Des 2026 05:48 WIB)

- **Total: $100 USDC**, 50 tempat dibayar:

| Peringkat | Hadiah |
|---|---|
| 1 | $20 |
| 2 | $11 |
| 3 | $7 |
| 4 | $5 |
| 5 | $3 |
| 6–14 | $2 masing-masing |
| 15–50 | $1 masing-masing |

- Cek jumlah: 20+11+7+5+3 = 46; 9×$2 = 18; 36×$1 = 36 → **total $100 ✔**
- **Biaya masuk: $0** (tidak ada entry fee tercantum).
- Pemenang mengklaim USDC dari escrow ke wallet Solana sendiri setelah hasil
  diposting (urusan Tahap 5).

---

## 3. JADWAL & DEADLINE (terverifikasi, WIB = UTC+7)

| Peristiwa | UTC | WIB |
|---|---|---|
| Kompetisi dibuka | 2026-12-07 16:00 (dari slug `...-20261207-1600`) | 2026-12-07 23:00 |
| **ENTRIES CLOSE — DEADLINE FINAL** | **2026-12-08 16:00** | **2026-12-08 23:00** |
| Sisa waktu saat Tahap 1 dimulai | ~17 jam | — |

- **Sisa waktu saat dokumen ini ditulis (8 Des 2026 ~05:55 WIB): ±17 jam.**
  Ini mendikte strategi: SATU entri berkualitas yang selesai dan lolos semua
  check lebih berharga daripada banyak iterasi. Target internal (lihat §8.1):
  game selesai + screenshot diambil **paling lambat 14:00 WIB**, submit pertama
  **paling lambat 17:00 WIB**, sisakan buffer ≥5 jam untuk perbaikan bila ada
  check yang menolak.
- Blind rounds: tidak ada feedback live; tidak ada rank/score live sampai
  hasil dipublikasikan. Entri pertama harus langsung sebagus mungkin.
- **Repo GitHub baru wajib dibuat SETELAH kompetisi dibuka** (2026-12-07
  16:00 UTC / 23:00 WIB) — repo lama ditolak check `repo_created_after_open`.
- Batas submit (pola program/v1, dari RULES.txt lokal): **maks 10 submission
  per entrant per hari UTC, 20 total**. Entri terakhir sebelum deadline adalah
  entri final (kecuali dipilih entri final lebih awal selagi entri masih
  dibuka).

---

## 4. WINNING CRITERIA — CARA PENILAIAN

Dari Full Brief halaman bounty (verbatim, diringkas):

> *"An AI judge compares the games two at a time by their screenshots and an
> outline of their source."*

Mekanisme (pola program/v1, dari RULES.txt kit lokal — teks kriteria judge
untuk bounty soccer belum dibaca; Tahap 2 wajib menyesuaikan, tapi strukturnya
analog dengan bounty Space):

1. **Juri AI, pairwise (dua-dua).** Bukan skor rubrik absolut — entri menang
   bila juri LEBIH SERING memilihnya dibanding entri lain dalam duel.
2. **Bahan penilaian juri = screenshot + outline source.** Juri TIDAK memainkan
   game secara mendalam. Yang dilihat: (a) contact sheet 3–4 screenshot
   (cover pertama besar 768×480, sisanya kecil di bawahnya), (b) outline
   source (nama file + deklarasi fungsi/kelas pertama, dibatasi ±1.536 token).
   Maka:
   - Screenshot adalah produk utama. Harus cantik, hidup, dan informatif
     pada pandangan pertama — **dan tetap terbaca saat dikecilkan ke
     768×480**: HUD (skor + jam) harus BESAR dan BOLD, bukan teks kecil.
   - Source harus terlihat terstruktur dan substansial (file terpisah per
     tanggung jawab, nama file/fungsi deskriptif — nama-nama itulah yang
     muncul di outline) — tapi jangan mengorbankan screenshot demi arsitektur.
3. **Kriteria judge (analog Space, diadaptasi ke soccer — urutan penting):**
   1. Game sepak bola yang **lengkap**, ditunjukkan di screenshot game itu
      sendiri: lapangan, dua gawang, dua tim, bola, papan skor, jam, dan
      pertandingan yang bisa berakhir. Entri yang bukan game yang bisa
      dimainkan kalah dari yang bisa dimainkan.
   2. Fun dan kedalaman: AI lawan/rekan yang membuat tiap serangan jadi
      keputusan, fisika bola yang terasa, dan pertandingan yang menegangkan
      sampai menit akhir.
   3. Feel dan polish: tendangan yang terasa, gol yang meledak (sorak,
      confetti, getar layar), dan transisi yang mulus.
   4. Tampilan dan orisinalitas: lapangan yang terbaca sebagai tempat dalam
      satu frame, dua tim yang mudah dibedakan, dan antarmuka yang cocok
      dengan fiksinya. Entri yang menyalin game komersial (nama, karakter,
      art, musik, level) kalah dari yang orisinal.
4. **Final heat:** hanya 200 entrant teratas di development board yang lolos
   ke final (200 = max(4×50 tempat berbayar, 32)). Submit AWAL penting:
   entri yang dinilai lebih dulu masuk dev board lebih dulu.
5. **Finalist review:** peringkat **1–3 final** ditahan untuk review manual
   tim make.fun selama **30 menit**. Harus bersih: game benar-benar jalan
   offline & orisinal; screenshot asli dari kode game.
6. **Handed-over sessions TIDAK mendapat tempat berbayar**
   (`handed_over_places: "none"`): build HARUS di harness yang session-nya
   terekam dan bisa di-bundle oleh kit CLI.
7. **Top 10 dihosting di makefun.gg** selama memegang posisi itu. Hosting
   memblokir `eval`/`new Function`, service worker, dan cookie; game yang
   meminta wallet/password/seed phrase di-scan dan ditolak. Game ini tidak
   memakai semua itu — aman.

### Prioritas desain yang diturunkan dari kriteria di atas
1. **Screenshot #1 harus memuat SEMUA 6 elemen wajib sekaligus** (lapangan +
   dua gawang + dua tim + bola + scoreboard + clock) dalam satu frame yang
   enak dilihat. Ini syarat lolos screen DAN senjata duel.
2. Visual: lapangan senja di bawah lampu sorot (dusk floodlit village pitch)
   — hijau bergaris, lumpur, tribun penonton mungil yang bergerak, bendera/
   bunting — supaya beda dari lapangan hijau polos generik.
3. Nama & konsep orisinal yang mudah diingat (judul ≤200 karakter, tampil
   publik): final turnamen kampung + derby dua bersaudara (lihat §5).
4. Game harus benar-benar bisa dimainkan sampai selesai: ada tujuan
   (menangkan final), progres (skor + jam berjalan), dan kondisi akhir
   (menang/seri/kalah + layar akhir + main lagi) — outline source yang
   menunjukkan loop permainan lengkap lebih meyakinkan daripada demo statis.

---

## 5. GAME DESIGN — "KAMPUNG CUP: UNDERDOGS OF THE MUDDY PITCH"

### 5.1 Nama & cerita (English, untuk dossier/submission)

- **Title:** **KAMPUNG CUP — Underdogs of the Muddy Pitch**
- **Teams:**
  - **Muddy Boots FC** (player team) — orange shirts, white shorts. The
    village underdogs: farmers, fishermen, and one schoolteacher. Never won
    anything. Ever.
  - **Golden Eagles FC** (opponents) — navy shirts, gold trim. Defending
    champions, unbeaten in 7 years, city academy graduates.
- **Story (short, with a light twist):** It is the Kampung Cup final, played
  at dusk under floodlights on the village's rain-soaked pitch. Muddy Boots
  have reached the final for the first time in 40 years. The twist: the
  Golden Eagles' star striker, **Rian**, is the younger brother of Muddy
  Boots' captain, **Bimo** — Rian left the village five years ago for the
  city academy, and tonight the brothers face each other with the Cup on the
  line. The Cup itself is older than both of them: dented, beloved, and
  engraved with every village champion since 1986. Win it, and the village
  finally gets its name on the Cup.
- **Tone:** warm, funny, underdog sports movie. Commentary lines in the event
  feed are short and playful ("Bimo shoots... OFF THE POST! The village
  gasps!"). All in-game text in **English** (judge reads screenshots).

### 5.2 Brief → fitur (pemetaan syarat ke implementasi konkret)

| Syarat brief | Fitur konkret |
|---|---|
| a pitch | Lapangan top-down lengkap: garis putih (touchline, halfway, kotak penalti, lingkaran tengah, titik penalti), rumput bergaris-garis (mowing stripes), bercak lumpur + genangan di tengah, tribun di kedua sisi panjang |
| two goals | Dua gawang di ujung kiri & kanan, lengkap dengan tiang, mistar, dan jaring (mesh) — gawang kiri = gawang lawan (tempat pemain mencetak gol), gawang kanan = gawang pemain |
| two teams | 5v5: tiap tim 1 kiper + 4 pemain lapangan; seragam kontras (oranye vs navy/emas); nomor punggung; nama pemain di layar susunan tim |
| a ball | Bola putih dengan bayangan + jejak gerak; fisika: gesekan, pantul tiang, tendangan bertenaga, operan |
| a scoreboard | HUD atas-tengah: `MUD 2 — 1 GLD` + nama tim + indikator babak (1ST HALF / 2ND HALF / ET) — font besar, kontras tinggi, terbaca di 768×480 |
| a clock | Jam pertandingan di scoreboard, format `MM:SS` match clock (00:00 → 45:00 per babak, dipercepat; lihat §5.4) + jam kecil di layar jeda |
| a match that can end | Peluit akhir di akhir babak 2 → layar FULL TIME (menang/seri/kalah) + statistik + tombol Play Again / Change Difficulty; seri → golden-goal extra time (P1), lalu penalti (P2) |

### 5.3 Gameplay

- **Mode:** satu pertandingan final 5v5 arcade, top-down, kamera tetap
  (seluruh lapangan terlihat dalam satu layar 1280×720 — tanpa scrolling;
  ini KRITIS agar screenshot selalu memuat semua elemen wajib).
- **Kontrol pemain (keyboard + mouse):**
  - `WASD` / `Arrow keys` — gerak pemain yang dikontrol.
  - `Space` atau `J` — SHOOT (tahan untuk charge power; lepas untuk menendang
    ke arah gerak / ke arah kursor mouse bila mouse digerakkan).
  - `K` atau `X` — PASS ke rekan terdekat searah (atau ke arah kursor bila
    mouse dipakai). Klik kiri mouse = pass ke arah kursor; klik kanan / tahan
    lalu lepas = shoot ke arah kursor.
  - `Shift` — SPRINT (stamina bar, habis → jalan biasa sampai pulih).
  - `Tab` atau `Q` — ganti pemain yang dikontrol secara manual (otomatis:
    kontrol berpindah ke rekan terdekat bola saat tim menguasai bola).
  - `P` / `Esc` — pause (menu: Resume / Restart / Quit to Title / Mute).
  - `M` — mute/unmute audio. `Enter` — mulai / lanjutkan di layar menu.
  - Semua kontrol dijelaskan di layar judul + panel "How to Play" (dan di
    tooltip singkat saat kickoff pertama).
- **AI:**
  - **Rekan setim (4 AI):** jaga posisi/formasi (1 bek, 2 gelandang, 1 penyerang
    + kiper), lari membuka ruang saat tim menguasai bola, menekan saat
    kehilangan bola, kembali ke posisi saat bola jauh.
  - **Lawan (5 AI):** pressing ke pembawa bola, marking, tekel (merebut bola
    dengan cooldown agar tidak mustahil), tembakan saat dekat gawang,
    kiper lawan bereaksi (posisi di garis gawang, diving save).
  - **Kiper (kedua tim):** AI penuh — posisi mengikuti bola, menangkap bola
    lambat, menepis bola keras (bola memantul), keluar sedikit saat bola
    dekat kotak.
  - **Kesulitan (pilih di title screen):** Amateur (AI lambat, kiper lemah),
    Semi-Pro (default, seimbang), Pro (AI cepat, tekel agresif, kiper kuat).
    Kesulitan mengubah kecepatan/reaksi AI dan akurasi tembakan lawan.
- **Fisika bola:**
  - Bola punya kecepatan + gesekan rumput (melambat alami); tendangan keras
    melaju jauh, operan melambat di kaki penerima.
  - Pantul tiang/mistar gawang (tiang = lingkaran kecil pemantul); bola
    memantul lembut di papan iklan? TIDAK — keluar lapangan = throw-in /
    corner / goal kick (lihat di bawah).
  - Bola "dimiliki" saat menyentuh kaki pemain yang dekat & pelan; pemain
    menggiring bola menempel di depannya; tekel lawan bisa merebut.
  - Shoot: arah + power (charge 0–100%, power memengaruhi kecepatan dan
    akurasi — power penuh = lebih meleset); bola bisa melambung (bayangan
    mengecil saat bola "di udara" sesaat setelah tendangan keras — efek
    visual sederhana).
- **Aturan pertandingan (disederhanakan, arcade):**
  - Kickoff di tengah setelah gol (tim kebobolan kickoff), jeda singkat
    1,5 detik + banner "GOAL!" / "KICK-OFF".
  - Bola keluar sisi panjang → **throw-in** cepat (bola dilempar ke pemain
    terdekat tim yang berhak, banner kecil "Throw-in — Muddy Boots").
  - Bola keluar di belakang gawang: bila terakhir disentuh penyerang →
    **goal kick** (kiper); bila terakhir disentuh bek/kiper → **corner**
    (bola ditempatkan di sudut, tendangan otomatis ke kotak penalti).
  - **Tanpa offside, tanpa kartu, tanpa pelanggaran** — sengaja dipotong demi
    scope & kejelasan (disebutkan di layar How to Play: "No offsides. No
    fouls. Just football.").
  - Gol hanya sah bila bola melewati garis gawang DI ANTARA tiang (bola yang
    melewati garis di luar tiang = keluar → goal kick/corner).
- **Sistem gol & perayaan:** gol → peluit pendek + sorak penonton + confetti
  + banner besar "GOAL!" + nama pencetak gol + skor update + getar layar
  kecil + event feed ("GOAL! Bimo 23' — Muddy Boots lead 2–1!").
- **Timer pertandingan:**
  - Durasi: **2 babak × 60 detik waktu nyata** (total 2 menit + jeda).
    Jam tampil sebagai match clock yang dipercepat: babak 1 = 00:00→45:00,
    babak 2 = 45:00→90:00 (1 detik nyata ≈ 0,75 "menit" pertandingan).
  - Half-time: peluit panjang → layar jeda singkat (skor babak 1, tombol
    "Start 2nd Half" / auto-lanjut 5 detik).
  - Full-time: peluit panjang 3× → layar akhir (lihat §5.5).
- **Kondisi akhir (match can end):**
  - **Menang** — skor pemain > lawan saat peluit akhir: layar "FULL TIME —
    MUDDY BOOTS WIN THE CUP!" + trofi + confetti + statistik.
  - **Seri** — skor sama: **P1 (wajib bila sempat): golden-goal extra time**
    30 detik ("NEXT GOAL WINS — GOLDEN GOAL!"); gol pertama menang. Bila
    masih seri setelah ET → **P2 (stretch): adu penalti** 3 tendangan tiap
    tim (aim dengan mouse/arah + timing power bar; kiper AI menebak arah).
    **Fallback bila P1/P2 terpotong:** seri adalah hasil akhir yang sah —
    layar "FULL TIME — IT'S A DRAW! The Cup is shared... for now." + tombol
    Play Again. Pertandingan TETAP berakhir; ini memenuhi brief.
  - **Kalah** — skor pemain < lawan: layar "FULL TIME — Golden Eagles retain
    the Cup." + statistik + "Rematch?" (Play Again).
  - Layar akhir selalu menampilkan: skor akhir, pencetak gol, jumlah
    tembakan, penguasaan bola (%), dan tombol Play Again + Change Difficulty.

### 5.4 Visual (Canvas 2D top-down, prosedural — NOL aset raster)

- **Gaya:** top-down 2D di `<canvas>` 1280×720 (DPR-aware), suasana senja:
  lampu sorot (floodlight glow) di empat sudut, langit tribun gelap di tepi,
  lapangan hijau bergaris terang di tengah. Painterly lewat gradien + noise
  halus yang digambar di kode — **tanpa gambar/foto luar sama sekali**.
- **Palet:**
  - Rumput: hijau terang `#3fae4a` / hijau gelap `#2f8f3a` (stripes),
    lumpur `#7a5a34`, genangan `#5a7fa8` (reflektif).
  - Garis lapangan: putih `#f5f5f0`, sedikit transparan di area lumpur.
  - Muddy Boots: oranye `#ff7a1a` + celana putih; Golden Eagles: navy
    `#1e2a5a` + emas `#f5c542`.
  - HUD: panel gelap semi-transparan `#101418cc`, teks putih, aksen emas.
  - Tribun: siluet penonton warna-warni (titik-titik bergerak), bunting
    warna-warni, papan iklan fiktif orisinal ("KOPI KAMPUNG", "MUDDY BOOTS
    FC", "KAMPUNG CUP 2026", "TOKO BOLA PAK RT").
- **Elemen lapangan:** garis lengkap (touchline, halfway, centre circle +
  spot, kotak penalti + titik penalti, arc), dua gawang dengan jaring
  (mesh digambar garis tipis), tiang putih, bendera sudut, bercak lumpur,
  genangan air, jejak kaki samar di tengah.
- **Pemain & bola:** pemain = lingkaran top-down (badan) + arah hadap
  (tanda kecil) + bayangan + nomor punggung di dalam lingkaran; pemain yang
  dikontrol punya cincin emas berdenyut + panah kecil; bola = lingkaran putih
  + bayangan + motion trail saat cepat; animasi lari = goyangan kecil
  (bobbing) + jejak langkah di lumpur.
- **Efek:** confetti saat gol & kemenangan, screen shake kecil saat gol,
  flash banner "GOAL!", partikel lumpur saat slide tackle/sprint di area
  lumpur, penonton melompat (naik-turun) saat gol, glow lampu sorot,
  transisi fade antar layar (title → kickoff → half-time → full-time).
- **Aset gambar yang perlu di-generate: NOL.** Semua visual prosedural di
  Canvas 2D / SVG inline. (Keputusan sadar: menghemat waktu, menjaga ukuran
  game kecil, dan menjaga dossier source tetap bersih — tidak ada file aset
  yang mengurangi porsi source di outline judge.) Jika Developer menemukan
  satu latar painterly benar-benar menaikkan kualitas title screen, BOLEH
  menambah maksimal 1 gambar yang di-generate sendiri sebagai `data:` URI
  atau file di `game/` — tapi ini opsional, bukan kebutuhan, dan TIDAK boleh
  menunda MVP.

### 5.5 Audio (Web Audio, sintetis — NOL file audio luar)

| # | SFX / musik | Cara sintesis |
|---|---|---|
| A1 | Kick (tendangan) | Thump: sine 120→60 Hz + noise burst pendek; power memengaruhi volume |
| A2 | Pass (operan) | Click pendek (sine 800 Hz, 30 ms) |
| A3 | Bounce (pantul tiang) | Metallic ping (triangle 1.200 Hz + decay cepat) |
| A4 | Whistle (peluit wasit) | Noise band-pass ~2.200 Hz, pola: 1× pendek (kickoff/gol), 2× (half-time), 3× panjang (full-time) |
| A5 | Crowd cheer (gol) | Noise putih ter-filter (band-pass lebar) swell 1,5 detik + beberapa "whistle" acak penonton |
| A6 | Crowd ambience | Loop noise cokelat sangat pelan + murmur acak; volume naik saat bola dekat gawang |
| A7 | UI click | Blip square 600 Hz, 40 ms |
| A8 | Goal horn / fanfare | 3 nada brass sintetis (sawtooth + lowpass) — C–E–G |
| A9 | Countdown beep | Beep 880 Hz saat kickoff countdown |
| A10 | Musik latar | Loop chiptune sederhana (melodi pentatonik, square + triangle bass, tempo ~112 BPM) di title screen & half-time; volume rendah saat bermain; toggle `M` / tombol mute |
| A11 | Tackle / slide | Noise swish (high-pass sweep) |

- Semua audio dibuat dengan WebAudio API (oscillator + noise buffer yang
  dibuat di kode). Audio dimulai setelah interaksi pengguna pertama
  (autoplay policy). Ada tombol mute + tombol `M`.

### 5.6 Layar / state game

1. **Title screen** — judul besar, subjudul, dua tim + susunan pemain,
   pilih kesulitan (Amateur / Semi-Pro / Pro), tombol Start Match, panel
   "How to Play", kredit kecil. Latar: lapangan senja + pemain idle.
2. **Countdown / Kickoff** — "KICK-OFF!" + 3-2-1 singkat, formasi kedua tim
   terlihat.
3. **Playing** — HUD lengkap (scoreboard + clock + stamina + event feed).
4. **Goal banner** — overlay 1,5 detik, lalu kickoff ulang.
5. **Half-time** — skor sementara, statistik babak 1, tombol lanjut.
6. **Extra time (P1)** — banner golden goal, clock ET.
7. **Penalty shootout (P2)** — layar khusus: aim + power bar.
8. **Full-time** — hasil + trofi/animasi + statistik + Play Again.
9. **Pause menu** — Resume / Restart / Quit to Title / Mute / How to Play.

### 5.7 Rencana 4 screenshot (deterministik, `?shot=N`)

Semua shot diambil pada **1280×720** (long side 1280 ≤ 1280 ✔, short side
720 ≥ 480 ✔), format **JPEG** (kualitas disetel agar tiap file ≤256 KiB),
dari game yang sedang berjalan di Chrome desktop. Mode deterministik:
`game/index.html?shot=1..4` (+ `?seed=` opsional) — memakai seeded PRNG
(mulberry32), posisi/skor/jam TETAP, gameplay di-pause (tidak ada timer yang
berjalan), sehingga screenshot bisa direproduksi byte-per-biji secara visual
oleh QA dan Developer.

| # | File | Komposisi (wajib terlihat) | State deterministik |
|---|---|---|---|
| 1 | `1-kickoff.jpg` (COVER) | **Seluruh lapangan** dari atas: dua gawang + jaring, kedua tim lengkap (10 pemain + 2 kiper), bola di tengah lapangan saat kickoff, scoreboard `MUD 0 — 0 GLD` + clock `00:00` + "1ST HALF", tribun + lampu sorot | Kickoff babak 1, formasi awal, bola di titik tengah, pemain yang dikontrol bercincin emas |
| 2 | `2-goal.jpg` | Momen gol: bola DI DALAM jaring gawang kiri, confetti, banner besar "GOAL!", pencetak gol merayakan (lengan terangkat), scoreboard `MUD 2 — 1 GLD` + clock `67:24`, penonton melompat | Skor 2–1, menit 67, bola di gawang, banner GOAL! aktif, kiper lawan tergeletak (dive gagal) |
| 3 | `3-title.jpg` | Title screen: judul "KAMPUNG CUP", subjudul, kedua tim + nama pemain, pilih kesulitan, tombol Start Match, panel kontrol, latar lapangan senja | Title screen, difficulty Semi-Pro terpilih |
| 4 | `4-fulltime.jpg` | Layar akhir: "FULL TIME — MUDDY BOOTS WIN THE CUP!", trofi emas + confetti, skor akhir `MUD 2 — 1 GLD`, statistik (shots, possession), tombol Play Again | Full-time, skor 2–1, stats terisi |

- **Aturan:** screenshot adalah render ASLI dari kode game (bukan mockup,
  bukan komposisi, bukan gambar luar). Nama file diurutkan agar shot 1
  menjadi cover (first by name). QA wajib memeriksa tiap shot: keenam elemen
  wajib terbaca di shot 1; shot 2–4 menunjukkan kelengkapan (gol, judul,
  akhir).
- **Catatan ukuran:** JPEG 1280×720 dengan scene ramai bisa >256 KiB —
  Developer/QA wajib menurunkan kualitas JPEG (mis. 0,80–0,85) dan memeriksa
  tiap file ≤256 KiB SEBELUM submit.

---

## 6. TECH STACK & HARD CONSTRAINTS

### 6.1 Tech stack (ditetapkan Analyst — mengikuti batasan bounty & pola TERBUKTI proyek sebelumnya)

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa game | **HTML + CSS + JavaScript vanilla, tanpa framework, tanpa build step** | Jalan dari file statis; zero-dependency = zero risiko gagal load |
| Render | **Canvas 2D** (single `<canvas>`, DPR-aware) | Paling andal lintas browser; cukup untuk top-down 2D yang kaya |
| Audio | **WebAudio API, suara disintesis di kode** | Tanpa file audio eksternal; SFX orisinal |
| Aset visual | **Prosedural di kode** (bentuk canvas, gradien, partikel) — tanpa gambar eksternal | Zero file eksternal; semua art "milik sendiri" |
| Font | **Font sistem** (`system-ui`, sans-serif tebal untuk HUD) | Tanpa webfont eksternal (itu request jaringan) |
| Entrypoint grader | **`main.ts` (TypeScript, Node 22 stdlib only)** di root repo | Wajib per pola program/v1; lihat §6.2 |
| Runtime dev | Node.js 22.18+; browser desktop Chrome untuk playtest + screenshot | Prasyarat bounty |
| Tooling submit | Kit resmi make.fun (`node cli/makefun.mjs` — check, bundle, submit) — **dari salinan kit LOKAL di workspace** (lihat §6.3) | Wajib untuk bundle transkrip & submit |

**Larangan stack:** tidak ada CDN, tidak ada `fetch()`/XHR/WebSocket di game,
tidak ada npm dependency untuk game, tidak ada `eval`/`new Function`
(diblokir CSP hosting makefun.gg), tidak ada service worker/cookie, tidak ada
model/AI key, tidak ada kode dari environment secret.

### 6.2 Hard constraints (dari RULES.txt kit lokal program/v1 — VERIFIKASI TAHAP 2)

| # | Constraint | Angka / aturan persis |
|---|---|---|
| C1 | **Repo GitHub publik** milik akun sendiri | Dibuat **setelah kompetisi dibuka** (2026-12-07 16:00 UTC). Commit yang di-submit harus ada di repo (SHA 40 karakter). |
| C2 | **LICENSE** di root, lisensi **OSI-approved** | MIT (contoh resmi). |
| C3 | **`main.ts`** di root repo | Dijalankan grader: `node /bot/main.ts` (Node 22, tanpa network, repo read-only di `/bot`, `/output` kosong & writable, **batas 10 detik wall / 1 CPU / 1024 MB**, exit code harus 0). Menyalin `game/` + `screenshots/` ke `/output` dan menulis `/output/dossier.json` dengan `buildDossier` dari `vendor/makefun-game.ts` (seperti starter kit). Dua run harus menghasilkan action log yang sama (deterministik — tanpa wall-clock/random tanpa seed di `main.ts`). |
| C4 | **`vendor/makefun-game.ts`** | Salinan kit, **tanpa diubah**. Gate membangun ulang dossier dengan library yang sama dan membandingkan byte-for-byte. |
| C5 | **`game/`** — game statis | `index.html` terbuka & bisa dimainkan di desktop Chrome; semua file yang di-load ada di bawah `game/`; **maks 993 file/direktori total dan 48 MiB**; `index.html` maks 1 MiB; tanpa symlink; seluruh `/output` maks 1.000 entri & 64 MiB. |
| C6 | **Referensi (nol network)** | Semua `<script src>`, `<link href>`, import, media `src` harus `data:` URI atau file di dalam `game/`. Tidak ada URL `http(s):`. |
| C7 | **`screenshots/`** — 3 atau 4 gambar | PNG/JPEG, **tiap file ≤256 KiB, sisi panjang ≤1280 px, sisi pendek ≥480 px**; nama file hanya `[A-Za-z0-9._-]`; render asli dari kode game, tidak diedit/dikomposisi/dipinjam; yang pertama menurut nama = cover. |
| C8 | **`dossier.json`** | Byte-for-byte hasil `buildDossier` dari `game/` + `screenshots/`, **≤1,5 MiB**; teks source dibatasi 160 KiB (file source yang tidak muat dipotong rapi + dicatat). |
| C9 | **JS parses** | Semua `.js`/`.mjs` + inline module script harus lolos parse sebagai ES module (ditampilkan, tidak menentukan validitas — tapi tetap wajib rapi). |
| C10 | **Transkrip sesi AI** | Bundle `.tar.gz` via kit CLI (`node cli/makefun.mjs bundle`) ATAU loose files. Wajib: **semua sesi** — top-level + semua subagent/worker/child, utuh, apa adanya. Wajib run record. Redaksi hanya untuk data pribadi user; **dilarang meredaksi kode/file/command/output/reasoning**. |
| C11 | **README.md + About repo** | README menampilkan 3 badge live make.fun (kompetisi, rank, reward) sebagai markdown image/`<img>`, link ke halaman bounty, tanpa placeholder. About: website = halaman bounty, topik wajib `makefun` (+ `ai-agents`, `bounties`, `games` direkomendasikan). |
| C12 | **`.makefun/owner.json`** | `{"wallet": "<wallet akun>"}` bila owner repo GitHub bukan login GitHub yang terlink ke akun make.fun. Wallet: `2fdEvMjtH2VqeBfw9jbgcbV3YC82TvT44DEVKmhP9nvN`. |
| C13 | **Judul entry** | Maks 200 karakter, plain text, tampil publik — jangan cantumkan handle/nama repo/secret. |
| C14 | **Entry message + signature** | Pesan `make.fun entry v1` ditandatangani Ed25519 oleh wallet akun, maks 10 menit sebelum submit (kit CLI yang mengurus). |
| C15 | **Orisinalitas** | Ide, art, suara, nama milik sendiri. Dilarang menyalin game komersial (FIFA/EA FC, eFootball, dll.) — nama, tim, pemain, lagu, art. Tim fiktif "Muddy Boots FC" & "Golden Eagles FC" aman. |
| C16 | **Tanpa secret** | Tidak ada secret/kredensial/API key yang ter-commit (check `committed_secret`). |
| C17 | **Kuota submit** | Maks 10/hari (UTC), 20 total per akun. Entri terakhir sebelum deadline = entri final. |

### 6.3 ⚠️ CATATAN KHUSUS — KIT & VENDOR (penting, dibaca Tahap 2 dulu)

- **JANGAN mengunduh kit soccer dari internet** (larangan tugas). Pola
  program/v1 sudah terbukti di dua proyek sebelumnya; salinan kit LOKAL sudah
  ada di workspace:
  - `~/workspace/makefun-space-exploration/kit/` (kit + `kit.tar.gz` +
    `kit.json`, CLI `cli/makefun.mjs`, starter lengkap dengan `main.ts`,
    `serve.ts`, `shots.json`, `take-shots.mjs`, `vendor/makefun-game.ts`)
  - `~/workspace/makefun-point-and-click/kit/` (kit + starter + vendor yang
    sama)
- **Tahap 2 (Architect) wajib:** (a) membandingkan `vendor/makefun-game.ts`
  dari kedua kit lokal — pakai yang konsisten dengan starter `main.ts`
  proyek Space (pola yang sudah lolos QA: copy `game/`+`screenshots/` →
  `/output`, tulis `dossier.json`); (b) membaca `RULES.txt` kit lokal untuk
  menyesuaikan teks kriteria judge soccer (bagian "The judge" di RULES.txt
  kit soccer akan menyebut kriteria soccer, bukan space — isinya belum
  dibaca; asumsikan analog §4.3); (c) memastikan `competition.yaml`/
  `kit.json` lokal cocok dengan slug soccer (bila tidak, catat sebagai
  risiko di laporan Architect — JANGAN mengunduh kit soccer).
- Struktur proyek mengikuti pola TERBUKTI proyek Space/Point-and-Click:
  `main.ts`, `serve.ts`, `game/` (index.html + src/), `vendor/`,
  `screenshots/`, `take-shots.mjs`, `shots.json`, `LICENSE`, `README.md`,
  `.makefun/owner.json`, `transcripts/`.

---

## 7. CHECKLIST FITUR

### 7.1 MVP — WAJIB (tanpa ini, entry gagal brief / gagal screen)

| # | Fitur | Kriteria terima (dapat diuji QA) |
|---|---|---|
| M1 | **Lapangan lengkap top-down** (garis, kotak penalti, lingkaran tengah, 2 gawang + jaring) | Buka game → seluruh lapangan + kedua gawang terlihat dalam satu layar tanpa scroll |
| M2 | **Dua tim 5v5 + bola** | 10 pemain lapangan + 2 kiper + bola terlihat; seragam kontras; nomor punggung terbaca |
| M3 | **Scoreboard + clock HUD** | Skor `MUD x — y GLD` + jam `MM:SS` + indikator babak selalu terlihat saat bermain; jam berjalan; skor berubah saat gol |
| M4 | **Kontrol pemain** (gerak + shoot + pass + sprint + ganti pemain + pause + mute) | Semua tombol berfungsi di Chrome desktop; kontrol tertulis di title screen & How to Play |
| M5 | **AI rekan + lawan + kiper** | Lawan menekan & menembak; rekan membuka ruang; kiper menyelamatkan/menepis; game bisa dimainkan sampai selesai tanpa pemain "bengong" |
| M6 | **Fisika bola** (gesekan, tendang, oper, pantul tiang) | Bola melambat alami; shoot keras lebih cepat; bola memantul di tiang, tidak menembus gawang dari luar |
| M7 | **Sistem gol + kickoff ulang** | Gol terdeteksi hanya bila bola melewati garis gawang di antara tiang; banner GOAL! + skor update + kickoff ulang otomatis |
| M8 | **Throw-in / corner / goal kick** (restart cepat) | Bola keluar → restart benar (pihak yang berhak) + banner kecil; permainan tidak macet |
| M9 | **Pertandingan bisa berakhir** | 2 babak × 60 detik → half-time → full-time → layar akhir (Menang/Seri/Kalah) + statistik + Play Again |
| M10 | **Layar judul + How to Play + pilih kesulitan** | Title screen memuat judul, tim, kesulitan, kontrol, tombol Start |
| M11 | **Suara WebAudio nyata** (kick, whistle, cheer, musik) + mute | Suara terdengar setelah interaksi pertama; `M`/tombol mute berfungsi; tanpa file audio |
| M12 | **Offline penuh** | DevTools Network = 0 request saat bermain (file:// atau server statis lokal); tanpa CDN/font luar |
| M13 | **`main.ts` (Node 22) menulis `/output`** | `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0 <10 detik, berisi `game/` + `screenshots/` + `dossier.json`; 2 run menghasilkan output identik |
| M14 | **`vendor/makefun-game.ts` dari kit lokal, tanpa diubah** | Byte-identik dengan salinan kit lokal yang dipakai |
| M15 | **4 screenshot asli 1280×720, ≤256 KiB tiap file** | Diambil dari game yang jalan via `?shot=1..4`; shot 1 memuat keenam elemen wajib; nama file berurutan (shot 1 = cover) |
| M16 | **Repo GitHub publik baru + LICENSE MIT + README badge + About** | Semua C1/C2/C11/C12 (§6.2) terpenuhi sebelum submit |
| M17 | **Orisinalitas** | Tanpa nama/art/musik game komersial; semua nama fiktif milik sendiri |
| M18 | **Mode deterministik `?shot=N`** | Tiap shot mereproduksi state yang sama (skor/jam/posisi tetap) di setiap run |

### 7.2 Fitur pembeda — UNTUK MENANG (prioritas setelah MVP kokoh)

| # | Fitur | Prioritas | Nilai jual vs judge |
|---|---|---|---|
| D1 | **Shot #1 "poster-worthy"**: kickoff senja di bawah lampu sorot, tribun penuh, HUD besar rapi | P0 | 80% penilaian dari screenshot pertama |
| D2 | **Golden-goal extra time** saat seri | P1 | "Match can end" lebih dramatis; bukti kelengkapan |
| D3 | **Adu penalti** (3 tendangan tiap tim) bila ET masih seri | P2 | Ending ketiga yang terlihat di outline |
| D4 | **Event feed / komentator singkat** ("GOAL! Bimo 23'") | P1 | Cerita terasa hidup di screenshot |
| D5 | **Statistik akhir** (shots, possession %, pencetak gol) | P1 | Kelengkapan terlihat di layar akhir |
| D6 | **Penonton bereaksi** (melompat saat gol, murmur naik saat peluang) | P1 | Hidup, atmosferik |
| D7 | **Efek juice**: confetti, screen shake, partikel lumpur, trail bola, glow lampu | P1 | Polish visual murah & berdampak |
| D8 | **3 tingkat kesulitan** (Amateur/Semi-Pro/Pro) | P1 | Replayability + aksesibilitas |
| D9 | **Charge-power shoot** (tahan Space = tembakan lebih keras, akurasi turun) | P1 | Kedalaman gameplay terasa |
| D10 | **Formasi & nama pemain** (11 nama fiktif + nomor) di title screen | P2 | Keluasan konten di outline |
| D11 | **Save skor terbaik (localStorage)** — best result vs tiap kesulitan | P3 | Bukan prioritas; hosting makefun.gg memblokir cookie tapi localStorage umumnya jalan — bila ragu, potong |
| D12 | **Cuaca/hujan ringan** (rintik di bawah lampu sorot) | P3 | Atmosfer; potong bila performa turun |

### 7.3 Yang SENGAJA tidak dibuat (out of scope)
- Multiplayer / online / leaderboard server (melanggar offline).
- 3D / WebGL / engine eksternal (risiko performa & waktu; Canvas 2D cukup).
- Offside, kartu, pelanggaran, VAR (dipotong demi scope; disebutkan jujur di How to Play).
- Mode karier / liga / banyak pertandingan (satu final yang padat > banyak mode tipis).
- Mobile/touch (bounty menilai desktop browser).
- Aset raster / gambar hasil generate (semua visual prosedural; lihat §5.4).
- Terjemahan multi-bahasa (English saja — judge membaca screenshot).

---

## 8. CATATAN UNTUK TAHAP BERIKUTNYA

### 8.1 Jadwal internal (WIB, Selasa 8 Des 2026) — deadline 23:00 WIB

| Waktu | Tahap | Target |
|---|---|---|
| 05:50–06:00 | Tahap 1 Analyst (dokumen ini) | Spesifikasi selesai |
| 06:00–07:30 | Tahap 2 Architect | Arsitektur + struktur file + rencana `main.ts`/`out/` + `shots.json`; verifikasi §6.3 dari kit lokal |
| 07:30–12:00 | Tahap 3 Developer | Kode game + `main.ts` + `take-shots.mjs`; playtest lokal |
| 12:00–14:00 | Tahap 4 QA | Verifikasi semua Hard Constraints §6.2 + checklist §7.1, 4 screenshot, uji sandbox lokal (perintah docker pola proyek Space §6.3 di SPEC proyek Space) |
| 14:00–17:00 | Tahap 5 Submission | Repo baru (setelah 7 Des 23:00 WIB), LICENSE MIT, README badge, About, bundle transkrip, `check` 100% PASS, submit pertama |
| 17:00–23:00 | Buffer | Perbaiki bila ada check yang menolak; submit ulang (kuota: 10/hari, 20 total) |

### 8.2 Cara submit (untuk Tahap 5 — JANGAN dilakukan di Tahap 1–4)
- Via kit CLI lokal dari dalam folder kit: `node cli/makefun.mjs submit
  --competition best-soccer-game-20261207-1600 --repo-url <url> --commit
  <sha40> --title "<judul>" --bundle <transcripts.tar.gz> --keypair <file>`;
  atau POST multipart ke
  `/api/competitions/best-soccer-game-20261207-1600/submissions`.
- Field wajib: `repo_url`, `commit_sha`, `bundle` (atau `transcripts` loose),
  `title` (opsional), `entry_message`, `entry_signature`.
- **Jangan meminta/menggunakan kredensial login atau dompet kripto di luar
  alur resmi kit.** Wallet penandatangan adalah wallet akun make.fun
  (Solana keypair) — pengelolaannya wewenang Tahap 5 + persetujuan Bapak.
- Entri terakhir sebelum 23:00 WIB adalah entri final (kecuali dipilih entri
  earlier sebagai final).

### 8.3 Struktur file yang diusulkan (untuk Tahap 2 — boleh disesuaikan)

```
makefun-soccer-game/            (folder kerja; repo GitHub baru terpisah)
├── main.ts                     # entrypoint grader (Node 22 stdlib)
├── serve.ts                    # server statis lokal untuk dev/playtest
├── take-shots.mjs              # ambil 4 screenshot via ?shot=N
├── shots.json                  # definisi 4 shot
├── LICENSE                     # MIT
├── README.md                   # + 3 badge live make.fun
├── .makefun/owner.json         # {"wallet": "2fdEvMjtH2VqeBfw9jbgcbV3YC82TvT44DEVKmhP9nvN"}
├── vendor/makefun-game.ts      # dari kit lokal, TANPA diubah
├── game/
│   ├── index.html              # entry game (canvas + HUD + overlay)
│   └── src/
│       ├── main.js             # bootstrap + game loop + state machine
│       ├── pitch.js            # gambar lapangan, gawang, tribun, lampu
│       ├── players.js          # pemain + AI rekan/lawan + kiper
│       ├── ball.js             # fisika bola + pantul + gol detection
│       ├── match.js            # timer, skor, babak, throw-in/corner, ET/penalti
│       ├── input.js            # keyboard + mouse
│       ├── audio.js            # WebAudio SFX + musik
│       ├── ui.js               # HUD, banner, layar judul/akhir, event feed
│       └── util.js             # PRNG seeded (mulberry32), helper
├── screenshots/
│   ├── 1-kickoff.jpg           # cover
│   ├── 2-goal.jpg
│   ├── 3-title.jpg
│   └── 4-fulltime.jpg
└── transcripts/                # bundle sesi (dikelola Tahap 5)
```

- **Catatan penamaan untuk outline judge:** nama file & fungsi harus
  deskriptif (`match.js: startSecondHalf, checkGoal, startGoldenGoal`;
  `ball.js: applyFriction, bounceOffPost`) — nama-nama inilah yang muncul di
  outline source (±1.536 token) yang dibaca judge. Jaga tiap file fokus pada
  satu tanggung jawab.
- **Batas dossier:** teks source dibatasi 160 KiB — jaga total source game
  tetap ringkas (target <120 KiB agar seluruh source masuk dossier utuh).

---

## 9. RISIKO & MITIGASI

| # | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| R1 | AI terlalu mudah (lawan tidak pernah menyerang) atau terlalu sulit (pemain tidak pernah menang) | Game terasa rusak saat dimainkan manusia (finalist review) | 3 tingkat kesulitan; playtest Tahap 3 + QA main 2 pertandingan penuh tiap kesulitan; setel angka (kecepatan/reaksi) di satu tempat (`players.js` config) |
| R2 | Bola macet (di sudut, di belakang gawang, di antara pemain) | Permainan berhenti; pertandingan tidak bisa berakhir | Restart otomatis: bola diam >3 detik tanpa pemilik → wasit "drop ball" ke tengah; semua restart (throw-in/corner/goal kick) punya timeout paksa |
| R3 | Gol tidak terdeteksi / terdeteksi salah (bola lewat garis di luar tiang) | Skor salah; klaim "complete game" runtuh | Deteksi gol hanya di segmen garis gawang antara dua tiang + bola melewati garis ke arah dalam; QA uji: tembak dari sudut sempit, tembak dari luar tiang |
| R4 | Screenshot >256 KiB atau sisi tidak sesuai | Check `screenshots` FAIL → entry invalid | Ambil JPEG 1280×720, kualitas 0,80–0,85; QA cek ukuran tiap file; turunkan kualitas bila perlu (jangan ubah resolusi di bawah 1280×720) |
| R5 | HUD tidak terbaca di contact sheet judge (cover dikecilkan ke 768×480) | Judge tidak melihat skor/jam → kalah duel | HUD besar & bold (skor ≥40 px, jam ≥28 px), kontras tinggi, panel gelap di belakang teks; QA tinjau shot 1 pada ukuran 768×480 |
| R6 | Teks kriteria judge soccer berbeda dari asumsi (kit soccer tidak dibaca) | Prioritas desain meleset | Tahap 2 baca RULES.txt kit lokal + sesuaikan; struktur kriteria program/v1 stabil lintas bounty (Space vs Point-and-Click) — risiko rendah |
| R7 | `vendor/makefun-game.ts` lokal tidak cocok dengan kit soccer | `dossier_matches` FAIL | Tahap 2 bandingkan vendor dari 2 kit lokal; bila berbeda, pakai yang dari starter `main.ts` proyek Space (pola lolos QA); catat di laporan |
| R8 | Transkrip tidak lengkap (sesi subagent hilang) | Gagal transcript gate / tidak dapat hadiah | Bundle dari sesi top-level SETELAH semua subagent selesai; pastikan semua sesi Tahap 1–5 masuk bundle |
| R9 | Waktu mepet (17 jam, 5 tahap) | Scope membengkak → tidak submit | MVP dulu (§7.1); D2/D3 (ET/penalti) hanya bila MVP + screenshot kokoh; submit pertama paling lambat 17:00 WIB |
| R10 | Repo dibuat sebelum kompetisi dibuka | Ditolak `repo_created_after_open` | Buat repo BARU di Tahap 5, setelah 7 Des 23:00 WIB (sudah lewat — aman bila dibuat 8 Des) |
| R11 | Performa: 10 pemain + partikel + penonton animasi di Canvas | Lag di Chrome | Gambar penonton sebagai sprite statis + animasi murah (offset Y sinus); partikel dibatasi (<200); QA ukur FPS |
| R12 | Audio tidak berbunyi (autoplay policy) | Kesan "game bisu" | AudioContext dibuat/resume pada interaksi pertama (klik/tombol Start); tombol Start = gestur pengguna, jadi musik title boleh mulai di sana |

---

## 10. KRITERIA SELESAI TAHAP 1 (checklist penyerahan)

- [x] Nama game + konsep + cerita ber-twist ditulis (§5.1)
- [x] Tiap syarat brief dipetakan ke fitur konkret (§5.2)
- [x] Gameplay lengkap: mode 5v5, kontrol keyboard+mouse, AI, fisika bola, gol, timer, kondisi akhir menang/seri/kalah (§5.3)
- [x] Visual: gaya, palet, elemen lapangan, animasi, efek; aset gambar = 0 (prosedural) (§5.4)
- [x] Audio: daftar SFX + musik sintetis WebAudio (§5.5)
- [x] Rencana 4 screenshot + mode deterministik `?shot=N` (§5.7)
- [x] Tech stack + hard constraints dari RULES.txt kit lokal (§6)
- [x] Checklist fitur MVP/pembeda/out-of-scope untuk QA (§7)
- [x] Jadwal internal + struktur file + risiko & mitigasi (§8–§9)
- [x] Tidak ada kode yang ditulis; hanya file `01-spesifikasi-analyst.md`

---

## 11. SUMBER (dibaca 8 Des 2026 ~05:50–06:00 WIB)

1. Halaman bounty (via Scout, 8 Des 2026 05:48 WIB):
   https://make.fun/bounty/best-soccer-game-20261207-1600 — hadiah $100,
   50 tempat, $0 entry, deadline 8 Des 2026 16:00 UTC / 23:00 WIB, brief.
2. RULES.txt kit lokal proyek Space Exploration (program/v1, dibaca langsung):
   `~/workspace/makefun-space-exploration/kit/best-space-exploration-game-20261204-1200-kit/RULES.txt`
   — gate (game_files, references, screenshots, dossier_matches, js_parses),
   dossier & judge view, heats, finalist review, submit, kuota.
3. Referensi format & kedalaman:
   `~/workspace/makefun-point-and-click/SPEC.md`,
   `~/workspace/makefun-space-exploration/01-spesifikasi-analyst.md`.
4. Pola proyek terbukti (struktur `main.ts`/`vendor/`/`take-shots.mjs`):
   `~/workspace/makefun-space-exploration/main.ts`,
   `~/workspace/makefun-space-exploration/screenshots/`.
5. Prompt pembuka proyek: `~/workspace/makefun-soccer-game/prompt-pembuka.txt`.

---
*Disusun oleh BOUNTY ANALYST (Tahap 1/5). Tidak ada kode yang ditulis pada tahap ini. Dokumen siap diserahkan ke ARCHITECT (Tahap 2).*
