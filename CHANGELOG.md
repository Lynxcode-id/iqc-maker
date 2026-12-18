# Changelog

## 1.0.8 — 2026-12-17

### Ditambahkan
- Dokumentasi interaktif di `docs/index.html`: playground dengan pratinjau langsung dan generator kode, galeri tema yang bisa dicari dan difilter, tabel opsi, contoh API, FAQ, dan changelog. Dibuat ulang dengan `npm run docs`.
- Skrip `npm run docs` dan field `homepage` di `package.json`.

### Diubah
- Bagian README diperluas: pengirim, mode bubble, centang, dan fallback emoji Android.
- Folder `docs` ikut terpublikasi di paket npm.

## 1.0.7 — 2026-12-17

### Diubah
- Rilis ini menggabungkan perubahan 1.0.5.
- Mode bubble 2 dan 3 sekarang punya sudut runcing (ekor) yang terlihat jelas di sisi kiri maupun kanan.

## 1.0.5 — 2026-12-17

### Ditambahkan
- Opsi `from` (`other` kiri / `me` kanan) dengan warna bubble keluar dan centang.
- Tiga mode bubble lewat `bubbleMode`: membulat, sudut runcing, dan sudut runcing + foto profil + nama.
- Opsi `name`, `avatar`, `nameColor`, `avatarColor`, `ticks`.
- Fallback emoji Android (Noto) untuk emoji yang tidak ada di peta Apple, opsi `androidEmoji`.
- Key tema: `bubble.outBg/outText/outTime/tick/tickRead`, `reply.outBg/outBar/outName/outText`.

### Diperbaiki
- Reaction bar, bubble, dan menu sekarang sejajar lurus di sisi yang sama.
- Emoji tak didukung tidak lagi tampil sebagai kotak kosong.

## 1.0.4 — 2026-11-30

### Dokumentasi
- Thumbnail di awal README.
- Bagian kredit diganti jadi **Kontributor**.


### Ditambahkan
- Tema bawaan baru **`whatsapp`** (dark) dan **`whatsapp-light`**, mirip menu WhatsApp iOS versi terbaru:
  - background chat WhatsApp yang di-blur
  - status bar klasik (sinyal + operator di kiri, jam di tengah, Wi-Fi + persen baterai di kanan)
  - reaction bar gelap dengan border tipis, tetap ada tombol **+**
  - bubble tanpa ekor
  - menu dalam kartu, ikon outline di kanan, garis pemisah tiap baris, **Lainnya...** di kartu terpisah
- Gaya menu `native` / `glass` yang bisa dipaksa lewat opsi `style` untuk tema apa pun.
- Opsi `statusBarStyle`, `carrier`, `wifi`, dan `batteryPercent`.
- Key tema baru: `style`, `statusBar.style`, `background.chat`, `pill.border`, `bubble.tail`, `menu.card`, `menu.cardBorder`, `menu.separator`.
- Alias tema: `default`, `bawaan`, `wa`, `wa-dark`, `wa-light`, `wa-terang`.

### Diubah
- Tema default sekarang `whatsapp` (sebelumnya `blue`). Tema lain dan tema custom tetap pakai gaya `glass`.
- Emoji di reaction bar gaya `native` diberi jarak supaya nggak ketimpa tombol **+**.

## 1.0.0 — 2026-11-30

Rilis pertama sebagai package npm.

### Ditambahkan
- `render()` dan class `IQC` untuk bikin gambar fake chat WhatsApp gaya iPhone.
- Bubble reply chat (nama + kutipan 2 baris, warna bar bisa diatur per pesan).
- Font SF Pro Text asli (Regular / Semibold / Bold), diunduh sekali lalu di-cache.
- Emoji Apple lewat emoji map dari Ditzzx, fallback ke emoji sistem.
- 86 tema bawaan: 22 warna dasar, 19 varian `dark-*`, 5 tema hitam (black, dark, amoled, graphite, onyx), dan 40 tema alam.
- Alias nama tema dalam bahasa Indonesia (`hitam`, `biru`, `biru-dark`, `senja`, `laut`, ...).
- `buildTheme`, `createTheme`, `registerTheme`, override `colors`, dan wallpaper sendiri lewat `background`.
- Label menu 9 bahasa (`id`, `en`, `ms`, `jv`, `su`, `es`, `pt`, `ar`, `ja`) + label custom.
- Output `png` / `jpeg` / `webp` / `avif`, `scale` 0.25–4×, atau objek `Canvas` mentah.
- Bisa dipakai lewat ESM dan CommonJS, sudah ada typing TypeScript.

### Diperbaiki (dibanding plugin lama)
- Jarak antarbaris teks dan jarak teks ke jam sekarang konsisten, jam nggak lagi mepet ke teks.
- Jam otomatis turun ke baris baru kalau baris terakhir nggak muat.
- Teks panjang dipotong rapi pakai `…`, nggak keluar dari bubble.
- Font cuma dimuat sekali dan unduhan yang rusak dibersihkan otomatis.
- Nggak lagi pakai file sementara di disk.
- Nggak lagi pakai sintaks `||=`, jadi aman buat loader plugin yang parser-nya lama.
