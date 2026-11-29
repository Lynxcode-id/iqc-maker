# Changelog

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
