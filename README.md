<div align="center">

<img src="https://raw.githubusercontent.com/its-dinda/image/main/1796010343636.jpeg" alt="iqc-maker" width="100%" style="aspect-ratio: 16 / 9; object-fit: cover; border-radius: 12px;" />

# iqc-maker

**Generator fake chat WhatsApp gaya iPhone (iQC)**
lengkap dengan bubble reply, font SF Pro, emoji Apple, dan **88 tema warna** yang bisa diatur sampai detail terkecil.

[![npm](https://img.shields.io/npm/v/iqc-maker?color=0a84ff)](https://www.npmjs.com/package/iqc-maker)
[![node](https://img.shields.io/node/v/iqc-maker)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/iqc-maker)](./LICENSE)

[Instalasi](#instalasi) • [Mulai Cepat](#mulai-cepat) • [Tema](#tema) • [API](#api) • [Contoh Bot](#contoh-plugin-bot-whatsapp-baileys)

</div>

---

> **Dokumentasi interaktif:** buka `docs/index.html` (di paket: `node_modules/iqc-maker/docs/index.html`) untuk playground, galeri tema, dan generator kode. Bikin ulang dengan `npm run docs`.

## Daftar Isi

- [Fitur](#fitur)
- [Instalasi](#instalasi)
- [Mulai Cepat](#mulai-cepat)
- [Reply Chat](#reply-chat)
- [Pengirim & Mode Bubble](#pengirim--mode-bubble)
- [Tema](#tema)
  - [Daftar tema bawaan](#daftar-tema-bawaan)
  - [Alias Bahasa Indonesia](#alias-bahasa-indonesia)
  - [Override warna](#override-warna)
  - [Bikin tema sendiri](#bikin-tema-sendiri)
  - [Wallpaper sendiri](#wallpaper-sendiri)
  - [Struktur objek tema](#struktur-objek-tema)
- [Opsi `render()`](#opsi-render)
- [API](#api)
- [Bahasa menu](#bahasa-menu)
- [Font, emoji & cache](#font-emoji--cache)
- [Contoh plugin bot WhatsApp (Baileys)](#contoh-plugin-bot-whatsapp-baileys)
- [TypeScript](#typescript)
- [FAQ & troubleshooting](#faq--troubleshooting)
- [Kontributor](#kontributor)
- [Lisensi](#lisensi)

---

## Fitur

- 🍏 **Mirip iOS asli**: status bar, emoji reaction bar, bubble, dan menu glass (Balas, Teruskan, Salin, ...).
- 💬 **Reply chat**: nama pengirim + kutipan 2 baris, warna bar bisa diatur per pesan.
- 🔤 **Font SF Pro Text asli**: Regular, Semibold, Bold. Jarak antarbaris dan jarak teks ke jam sudah dirapikan.
- 😀 **Emoji Apple** di teks, nama, reply, dan reaction bar.
- 📱 **Tema bawaan `whatsapp`** yang mirip menu WhatsApp iOS asli: ikon di kanan, garis pemisah, kotak "Lainnya..." terpisah, background chat blur, dan status bar operator.
- 🎨 **88 tema**: tema WhatsApp iOS, warna dasar, versi dark tiap warna, hitam/AMOLED, sampai tema alam (laut, hutan, aurora, galaksi, gunung berapi, ...).
- 🛠️ **Kustom penuh**: tiap warna bisa di-override, bisa bikin tema sendiri, bisa pakai wallpaper sendiri.
- 🖼️ **Gambar** di dalam bubble (dengan atau tanpa caption).
- 🌐 Label menu dalam **9 bahasa**, atau tulis sendiri.
- 📦 Bisa dipakai lewat **ESM dan CommonJS**, ada **typing TypeScript**.
- ⚡ Output `png` / `jpeg` / `webp` / `avif`, bisa di-`scale` sampai 4× untuk hasil HD.

---

## Instalasi

```bash
npm install iqc-maker
```

```bash
yarn add iqc-maker
```

```bash
pnpm add iqc-maker
```

> Butuh **Node.js 18+**. Satu-satunya dependency adalah [`@napi-rs/canvas`](https://www.npmjs.com/package/@napi-rs/canvas) (prebuilt, nggak perlu compile). Jalan di Linux, Windows, macOS, dan Android/Termux (arm64).

---

## Mulai Cepat

### ESM

```js
import { writeFile } from 'fs/promises'
import { render } from 'iqc-maker'

const buffer = await render({
    text: 'jangan ganggu pacarku jangan ganggu pacar ku',
    theme: 'black',
})

await writeFile('iqc.png', buffer)
```

### CommonJS

```js
const { render } = require('iqc-maker')

render({ text: 'halo dunia 👋', theme: 'pink' }).then(buf => {
    require('fs').writeFileSync('iqc.png', buf)
})
```

### Langsung string

```js
const buffer = await render('halo semua')
```

### Instance dengan setelan default sendiri

```js
import { IQC } from 'iqc-maker'

const iqc = new IQC({ theme: 'dark-blue', locale: 'id', timeZone: 'Asia/Makassar' })

await iqc.preload()
const a = await iqc.render({ text: 'pesan pertama' })
const b = await iqc.render({ text: 'pesan kedua', theme: 'sakura' })
```

---

## Reply Chat

```js
await render({
    text: 'jangan ganggu pacarku jangan ganggu pacar ku',
    reply: {
        name: 'Lynx decode - acc 1',
        text: 'jangan ganggu pacarku jangan ganggu pacar ku nanti aku jadi cemburuuuuuu',
    },
    theme: 'blue',
})
```

| Field   | Tipe     | Keterangan |
|---------|----------|------------|
| `name`  | `string` | Nama pengirim pesan yang dibalas. Dipotong `…` kalau kepanjangan. |
| `text`  | `string` | Isi pesan yang dibalas. Maksimal 2 baris, sisanya dipotong `…`. |
| `color` | `string` | *(opsional)* Warna bar & nama khusus pesan ini, misalnya `'#ff9500'`. |

> Lebar bubble otomatis menyesuaikan teks utama atau reply, mana yang lebih panjang. Reply nggak tampil kalau `image` diisi.

---

## Tema

Pakai nama tema:

```js
await render({ text: 'halo', theme: 'aurora' })
```

### Tema bawaan: `whatsapp`

Kalau `theme` nggak diisi, yang dipakai adalah **`whatsapp`**, tampilan menu WhatsApp iOS dark mode versi terbaru:

- Background chat WhatsApp yang di-blur.
- Status bar gaya lama: sinyal + operator di kiri, jam di tengah, Wi-Fi + persen baterai di kanan.
- Reaction bar gelap dengan tombol **+**.
- Bubble tanpa ekor.
- Menu dalam kartu, teks di kiri, ikon outline di kanan, garis pemisah di tiap baris, dan **Lainnya...** di kartu terpisah.

```js
await render({ text: 'anjay kamu bohong' })                    // otomatis tema whatsapp
await render({ text: 'versi terang', theme: 'whatsapp-light' })
await render({ text: 'halo', carrier: 'TELKOMSEL', network: 'LTE', battery: 88 })
```

#### Gaya menu: `native` vs `glass`

Ada dua gaya tampilan:

| Gaya | Dipakai oleh | Ciri |
|------|--------------|------|
| `native` | `whatsapp`, `whatsapp-light` | Kartu menu ala WhatsApp iOS, ikon di kanan, ada garis pemisah. |
| `glass`  | Semua tema lain & tema custom | Panel kaca melengkung, ikon di kiri (gaya iQC klasik). |

Gaya bisa dipaksa untuk tema apa pun:

```js
await render({ text: 'pink tapi gaya WA', theme: 'pink', style: 'native' })
await render({ text: 'WA tapi gaya kaca', theme: 'whatsapp', style: 'glass' })
await render({ text: 'status bar notch', theme: 'whatsapp', statusBarStyle: 'notch' })
```

### Daftar tema bawaan

Lihat semuanya lewat kode:

```js
import { listThemes } from 'iqc-maker'

listThemes()          // semua tema
listThemes('dark')    // semua tema mode gelap (sesuai mode)
listThemes('earth')   // tema alam
```

#### 📱 WhatsApp iOS (`whatsapp`): 2

`whatsapp` (default) · `whatsapp-light`

#### 🎨 Warna dasar (`colors`): 22

`blue` · `pink` · `red` · `orange` · `yellow` · `lime` · `green` · `mint` · `teal` · `cyan` · `navy` · `indigo` · `purple` · `lavender` · `magenta` · `peach` · `brown` · `gray` · `white` · `gold` · `silver` · `rosegold`

#### 🌑 Versi gelap tiap warna (`colors-dark`): 19

`dark-blue` · `dark-pink` · `dark-red` · `dark-orange` · `dark-yellow` · `dark-lime` · `dark-green` · `dark-mint` · `dark-teal` · `dark-cyan` · `dark-navy` · `dark-indigo` · `dark-purple` · `dark-lavender` · `dark-magenta` · `dark-peach` · `dark-brown` · `dark-gold` · `dark-rosegold`

#### ⚫ Hitam (`dark`): 5

| Tema       | Keterangan |
|------------|------------|
| `black`    | Hitam pekat dengan aksen abu, cocok buat yang mau "item". |
| `dark`     | Dark mode iOS asli, aksen biru sistem. |
| `amoled`   | Hitam murni `#000`, tanpa blob, hemat baterai. |
| `graphite` | Abu tua kebiruan. |
| `onyx`     | Hitam kilap dengan aksen perak. |

#### 🌍 Alam (`earth`): 40

| Terang | Gelap |
|--------|-------|
| `ocean` · `sky` · `sunrise` · `sunset` · `beach` · `coral` · `lagoon` · `glacier` · `arctic` · `forest` · `jungle` · `moss` · `matcha` · `meadow` · `spring` · `sakura` · `lavenderfield` · `sunflower` · `autumn` · `desert` · `savanna` · `canyon` · `earth` · `clay` · `stone` · `mocha` · `cherry` · `grape` · `lemon` · `rainbow` | `aurora` · `galaxy` · `midnight` · `twilight` · `volcano` · `deepsea` · `nightforest` · `storm` · `eclipse` · `nebula` |

> Mau lihat preview semua tema? Clone repo-nya, lalu jalankan `npm run preview`. Hasilnya masuk ke `./iqc-themes/`.

### Alias Bahasa Indonesia

Nama tema nggak case-sensitive, dan spasi/underscore otomatis jadi `-`.

| Alias | Tema |
|-------|------|
| `hitam`, `item` | `black` |
| `gelap`, `ios` | `dark` |
| `putih`, `light` | `white` |
| `default`, `bawaan`, `wa`, `wa-dark` | `whatsapp` |
| `wa-light`, `wa-terang` | `whatsapp-light` |
| `biru` | `blue` |
| `biru-tua` / `biru-muda` | `navy` / `sky` |
| `merah` · `merah-muda` | `red` · `pink` |
| `oren`, `oranye`, `jingga` | `orange` |
| `kuning` · `hijau` · `hijau-muda` | `yellow` · `green` · `mint` |
| `tosca`, `toska` | `teal` |
| `ungu`, `violet` · `lembayung` | `purple` · `lavender` |
| `coklat`, `cokelat` | `brown` |
| `abu`, `abu-abu`, `grey` | `gray` |
| `emas` · `perak` · `rose` | `gold` · `silver` · `rosegold` |
| `laut` · `langit` · `pantai` | `ocean` · `sky` · `beach` |
| `hutan` · `gurun` · `gunung` | `forest` · `desert` · `volcano` |
| `senja` · `fajar` · `malam` · `galaksi` | `sunset` · `sunrise` · `midnight` · `galaxy` |

Varian gelap juga bisa pakai alias:

```js
render({ text: 'halo', theme: 'biru dark' })   // → dark-blue
render({ text: 'halo', theme: 'gelap-merah' }) // → dark-red
render({ text: 'halo', theme: 'ungu-gelap' })  // → dark-purple
```

### Override warna

Ganti sebagian warna tanpa bikin tema baru, lewat `colors`:

```js
await render({
    text: 'override warna doang',
    theme: 'black',
    colors: {
        bubble: { bg: '#1a1a1a', text: '#00ff9c', time: '#4d7f68' },
        reply: { bar: '#00ff9c', name: '#00ff9c' },
        menu: { danger: '#ff2d55' },
    },
})
```

### Bikin tema sendiri

#### 1. Dari palet singkat (`buildTheme` / `registerTheme`)

Cukup isi 3 warna gradasi background, 4 warna blob, dan 1 warna aksen. Warna lainnya (reply, menu glass, status bar, baterai, dan seterusnya) dihitung otomatis supaya tetap serasi.

```js
import { registerTheme, render } from 'iqc-maker'

registerTheme('lynx', {
    mode: 'dark',                                     // 'light' | 'dark'
    background: ['#05010a', '#0e0418', '#170726'],    // gradasi atas → bawah
    blobs: ['#ff2d55', '#bf5af2', '#5e5ce6', '#ff375f'],
    accent: '#ff2d55',                                // bar reply, nama, tint menu
})

await render({ text: 'tema lynx', theme: 'lynx' })
```

Field tambahan opsional untuk palet:

| Field       | Keterangan |
|-------------|------------|
| `underlay`  | Warna lapisan bawah reaction bar. |
| `highlight` | Warna blob sorotan pertama (default putih transparan). |
| `surface`   | Warna bubble. |
| `danger`    | Warna menu "Hapus". |
| `overrides` | Objek tema parsial yang di-merge paling akhir. |

#### 2. Turunan dari tema yang sudah ada

```js
registerTheme('erine', {
    extends: 'pink',
    bubble: { bg: '#fff5fa' },
    reply: { bar: '#ff4f9a', name: '#ff4f9a' },
})
```

#### 3. Langsung objek tanpa didaftarkan

```js
import { buildTheme, render } from 'iqc-maker'

const neon = buildTheme({
    mode: 'dark',
    background: ['#000000', '#000000', '#001a12'],
    blobs: ['#00ff9c', '#00e1ff', '#00ff9c', '#00b3ff'],
    accent: '#00ff9c',
})

await render({ text: 'neon', theme: neon })
```

### Wallpaper sendiri

```js
await render({
    text: 'pakai wallpaper',
    theme: 'dark',
    background: { image: './wallpaper.jpg', dim: 0.25 },
})

await render({ text: 'dari URL', background: 'https://example.com/bg.jpg' })
await render({ text: 'dari buffer', background: someBuffer })
await render({ text: 'warna polos', background: { solid: '#101010' } })
```

`image` bisa berupa path, URL, atau `Buffer`, dan otomatis di-*cover* ke ukuran canvas. `dim` (`0`–`1` atau string warna) menggelapkan wallpaper supaya teks tetap kebaca. Menu glass ikut memantulkan wallpaper ini.

### Struktur objek tema

Semua key di bawah ini bisa di-override lewat `colors`, `registerTheme`, atau `createTheme`.

```js
{
    name: 'blue', label: 'Blue', mode: 'light', category: 'colors',
    style: 'glass',                          // 'glass' | 'native'
    background: {
        image: null,                         // path | url | Buffer
        gradient: ['#e8f4fa', '#d4ebf8', '#bfe0f6'],
        blobs: ['rgba(255,255,255,0.9)', '#5dade2', '#85c1e9', '#3498db', '#2e86c1'],
        solid: undefined,                    // isi untuk warna polos
        dim: undefined,                      // penggelap wallpaper
        chat: null,                          // background chat blur (tema whatsapp)
        // chat: { header, avatar, accent, incoming, outgoing, blur: 16, overlay }
    },
    statusBar: {
        style: 'notch',                      // 'notch' | 'classic'
        text: '#000000',                     // jam, sinyal, 4G
        inactive: 'rgba(0,0,0,0.3)',         // bar sinyal kosong
        battery: { body, border, cap, fill, low, charging, bolt, boltStroke },
    },
    pill: {                                  // reaction bar
        bg: '#ffffff', underlay: '#b6dff4', shadow: 'rgba(...)',
        plusBg: '#e7e7e9', plusIcon: '#7b7b80',
        border: null,                        // garis tepi reaction bar
    },
    bubble: {
        bg: '#ffffff', text: '#000000', time: '#7d7d82', shadow: 'rgba(0,0,0,0.08)',
        mediaTimeBg: 'rgba(0,0,0,0.38)', mediaTimeText: '#ffffff',
        tail: true,                          // ekor bubble
    },
    reply: { bg: '#e8f3fc', bar: '#3a8ee6', name: '#2b7fd8', text: '#5b5b60' },
    menu: {
        shadow, overlay,                     // overlay = penggelap glass (dark mode)
        tintTop, tintBottom, sheen, glow, spec, rimTop, rimBottom,
        text: '#000000', icon: '#000000', danger: '#c10b27', divider: 'rgba(0,0,0,0.15)',
        card, cardBorder, separator,         // dipakai gaya native
    },
}
```

Format warna yang didukung: `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`.

---

## Pengirim & Mode Bubble

```js
await render({ text: 'halo', from: 'me', bubbleMode: 2 })
await render({ text: 'halo', from: 'other', bubbleMode: 3, name: 'Sinju', avatar: './pp.jpg' })
```

| Mode | Tampilan |
|------|----------|
| `1` | Bubble membulat (bawaan). |
| `2` | Sudut runcing saja, tanpa foto profil. |
| `3` | Sudut runcing + foto profil + nama pengirim berwarna (hanya untuk `from: 'other'`). |

```js
await render({ text: 'oke', from: 'me', ticks: 'sent' })
await render({ text: 'halo 🫩', androidEmoji: './emoji-android' })
```

| `ticks` | Tampilan |
|---------|----------|
| `'read'` | Dua centang biru (bawaan). |
| `'delivered'` | Dua centang abu-abu. |
| `'sent'` | Satu centang abu-abu. |
| `false` | Tanpa centang. |

`from: 'other'` menaruh bubble, reaction bar, dan menu di kiri; `from: 'me'` di kanan dengan centang. Sisi kiri/kanan ketiganya selalu lurus.

---

## Opsi `render()`

| Opsi          | Tipe | Default | Keterangan |
|---------------|------|---------|------------|
| `text`        | `string` | — | Isi pesan. Mendukung `\n` dan emoji. Wajib diisi kalau `image` kosong. |
| `image`       | `Buffer \| string` | `null` | Gambar di dalam bubble (path / URL / Buffer). |
| `reply`       | `{ name, text, color? }` | `null` | Bubble reply. |
| `theme`       | `string \| object` | `'whatsapp'` | Nama tema, alias, atau objek tema. |
| `style`       | `'native' \| 'glass'` | ikut tema | Paksa gaya menu. |
| `statusBarStyle` | `'classic' \| 'notch'` | ikut tema | Paksa gaya status bar. |
| `carrier`     | `string` | `'INDOSAT'` | Nama operator (status bar `classic`). `''` untuk menyembunyikan. |
| `wifi`        | `boolean` | `true` | Ikon Wi-Fi di status bar `classic`. |
| `batteryPercent` | `boolean` | `true` | Persen baterai di status bar `classic`. |
| `from`        | `'other' \| 'me'` | `'other'` | Pengirim. `me` = bubble di kanan. |
| `bubbleMode`  | `1 \| 2 \| 3` | `1` | Bentuk bubble (lihat di atas). |
| `name`        | `string` | — | Nama pengirim (mode 3). |
| `avatar`      | `Buffer \| string` | — | Foto profil (mode 3). Kosong = inisial berwarna. |
| `nameColor`, `avatarColor` | `string` | otomatis | Warna nama / avatar. |
| `ticks`       | `'read' \| 'delivered' \| 'sent' \| false` | `'read'` | Centang untuk `from: 'me'`. |
| `androidEmoji` | `boolean \| string` | `true` | Emoji yang tidak ada di peta Apple diambil dari emoji Android (Noto). String = folder lokal. |
| `colors`      | `object` | — | Override sebagian warna tema. |
| `background`  | `string \| Buffer \| object` | — | Wallpaper / warna polos / override background. |
| `time`        | `string` | jam sekarang | Jam di status bar, misalnya `'00.56'`. |
| `bubbleTime`  | `string` | `= time` | Jam di dalam bubble. |
| `timeZone`    | `string` | `'Asia/Jakarta'` | Zona waktu kalau `time` dikosongkan. |
| `network`     | `string` | `'4G'` | `'4G'`, `'5G'`, `'LTE'`, `'wifi'`, atau `''` untuk disembunyikan. |
| `signal`      | `0–4` | `4` | Jumlah bar sinyal. |
| `battery`     | `0–100` | `90` | Persen baterai. ≤ 20 jadi merah kalau nggak dicas. |
| `charging`    | `boolean` | `true` | Baterai hijau + ikon petir. |
| `reactions`   | `string[]` | `😈 🥱 ⚡ 🔥 😒 😹 🤭` | Maksimal 7 emoji di reaction bar. |
| `locale`      | `string` | `'id'` | Bahasa label menu. |
| `labels`      | `object` | — | Label menu custom (`reply`, `forward`, `copy`, `star`, `delete`, `more`). |
| `statusBar`   | `boolean` | `true` | `false` untuk menyembunyikan status bar. |
| `reactionBar` | `boolean` | `true` | `false` untuk menyembunyikan reaction bar. |
| `menu`        | `boolean` | `true` | `false` untuk menyembunyikan menu. |
| `format`      | `string` | `'png'` | `png`, `jpeg`/`jpg`, `webp`, `avif`. |
| `quality`     | `1–100` | `92` | Kualitas untuk jpeg/webp/avif. |
| `scale`       | `0.25–4` | `1` | Resolusi output. Ukuran dasar 590×1280. |
| `output`      | `'buffer' \| 'canvas'` | `'buffer'` | `'canvas'` mengembalikan objek `Canvas` mentah. |
| `cacheDir`    | `string` | `~/.cache/iqc-maker` | Lokasi cache font & emoji. |
| `fonts`       | `object` | SF Pro | Font sendiri: `{ regular, semibold, bold }` (path / URL / Buffer). |
| `emoji`       | `string \| Buffer \| object \| false` | emoji Apple | Sumber emoji map, atau `false` untuk emoji sistem. |
| `offline`     | `boolean` | `false` | Jangan download apa-apa, cuma pakai cache/file lokal. |
| `timeout`     | `number` | `60000` | Timeout download (ms). |
| `logger`      | `function \| false` | `process.emitWarning` | Penampung pesan peringatan. |

---

## API

```ts
render(options | text): Promise<Buffer>
preload(assetOptions?): Promise<{ fonts, emoji, cacheDir }>
configure(options): IQC                    // ubah default instance bersama

new IQC(defaults?)
  .render(options | text): Promise<Buffer | Canvas>
  .preload(assetOptions?)
  .options
  .version

getTheme(nameOrObject?, overrides?): Theme  // ambil salinan tema (aman diubah)
createTheme(base, overrides?): Theme        // alias getTheme
buildTheme(definition): Theme               // tema dari palet singkat
registerTheme(name, definitionOrPartial): Theme
listThemes(filter?): { name, label, mode, category }[]
resolveTheme(nameOrAlias): string | null
clearCache(cacheDir?): Promise<void>

locales            // label menu bawaan
defaultReactions   // emoji default
layout             // konstanta ukuran & posisi
version            // '1.0.0'
```

### `configure()`: setelan global sekali di awal

```js
import { configure, render } from 'iqc-maker'

configure({ theme: 'hitam', timeZone: 'Asia/Makassar', cacheDir: './tmp/iqc' })

await render('semua render sekarang otomatis tema hitam')
```

### `preload()`: panaskan cache di awal bot

```js
import { preload } from 'iqc-maker'

const info = await preload()
console.log(info) // { fonts: { regular: true, semibold: true, bold: true, fallback: false }, emoji: 3600, cacheDir: '...' }
```

---

## Bahasa menu

| Kode | Bahasa | Contoh |
|------|--------|--------|
| `id` | Indonesia (default) | Balas · Teruskan · Salin · Beri bintang · Hapus · Lainnya... |
| `en` | English | Reply · Forward · Copy · Star · Delete · More... |
| `ms` | Melayu | Balas · Majukan · Salin · Bintangkan · Padam · Lagi... |
| `jv` | Jawa | Bales · Terusna · Salin · Wenehi lintang · Busak · Liyane... |
| `su` | Sunda | Bales · Teraskeun · Salin · Béntangan · Pupus · Lianna... |
| `es` | Español | Responder · Reenviar · Copiar · Destacar · Eliminar · Más... |
| `pt` | Português | Responder · Encaminhar · Copiar · Favoritar · Apagar · Mais... |
| `ar` | العربية | رد · إعادة توجيه · نسخ · تمييز بنجمة · حذف · المزيد... |
| `ja` | 日本語 | 返信 · 転送 · コピー · スター · 削除 · その他... |

Label custom:

```js
render({ text: 'halo', labels: { reply: 'Bales cuy', delete: 'Buang' } })
```

---

## Font, emoji & cache

Emoji yang ada di peta Apple dipakai apa adanya, termasuk di reaction bar. Emoji yang tidak ada di peta Apple otomatis diambil dari emoji Android (Noto), disimpan di `<cacheDir>/emoji-android`, lalu dipakai ulang dari cache. Kalau tidak ketemu di mana pun, emoji dilewati, tidak tampil sebagai kotak kosong. Matikan dengan `androidEmoji: false`, atau arahkan ke folder lokal berisi `<kode-emoji>.png` dengan `androidEmoji: './folder'`.

- **Font**: saat pertama kali dipakai, SF Pro Text (Regular/Semibold/Bold) diunduh lalu disimpan di `cacheDir/fonts`. Kalau gagal, otomatis pakai Inter, lalu font sistem. Kalau weight Semibold/Bold nggak ada, tebal huruf disimulasikan.
- **Emoji**: emoji map Apple (filenya cukup besar, cuma sekali unduh) disimpan di `cacheDir/emoji`. Kalau gagal, dipakai emoji sistem.
- **Lokasi cache**: default `~/.cache/iqc-maker`. Bisa diganti lewat opsi `cacheDir` atau env `IQC_MAKER_CACHE`.
- **Server tanpa internet**: salin folder cache dari mesin lain atau isi `fonts` / `emoji` dengan file lokal, lalu set `offline: true`.

```js
new IQC({
    fonts: {
        regular: './fonts/SF-Pro-Text-Regular.otf',
        semibold: './fonts/SF-Pro-Text-Semibold.otf',
        bold: './fonts/SF-Pro-Text-Bold.otf',
    },
    emoji: './assets/emoji-apple.json',
    offline: true,
})
```

> ⚠️ **Lisensi aset**: SF Pro dan desain emoji Apple adalah milik Apple Inc. dan **nggak dibundel** di package ini. Aset itu diunduh saat runtime dari repo publik pihak ketiga. Kalau mau dipakai untuk komersial, pastikan kamu punya hak pakainya, atau ganti dengan font/emoji lain lewat opsi `fonts` dan `emoji`.

---

## Contoh plugin bot WhatsApp (Baileys)

Contoh untuk struktur plugin `handler` ala bot MD (ESM):

```js
import { render, resolveTheme, listThemes } from 'iqc-maker'

let handler = async (m, { conn, args, usedPrefix, command }) => {
    let theme = 'whatsapp'
    if (args[0] && args[0].startsWith('-')) theme = resolveTheme(args.shift().slice(1)) || 'whatsapp'

    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''
    const isImage = /image\/(jpe?g|png|webp)/.test(mime)

    let text = args.join(' ').trim()
    let reply = null
    const parts = text.split('|').map(s => s.trim())

    if (parts.length >= 3 && parts[0]) {
        text = parts[0]
        reply = { name: parts[1], text: parts.slice(2).join(' | ') }
    } else if (m.quoted && text && !isImage) {
        reply = { name: m.quoted.name || await conn.getName(m.quoted.sender), text: m.quoted.text || 'Pesan' }
    } else if (!text) {
        text = m.quoted?.text || ''
    }

    if (!text && !isImage) return m.reply(`Contoh:\n${usedPrefix + command} halo\n${usedPrefix + command} -hitam halo\n${usedPrefix + command} teks | nama | pesan`)

    const buffer = await render({
        text,
        reply,
        theme,
        image: isImage ? await q.download() : null,
    })
    await conn.sendMessage(m.chat, { image: buffer }, { quoted: m })
}

handler.help = ['iqc <teks>']
handler.tags = ['maker']
handler.command = /^iqc$/i

export default handler
```

Cara pakai di WhatsApp:

```
.iqc halo semua
.iqc -hitam halo semua
.iqc -biru-dark halo semua
.iqc -aurora halo semua
(balas sebuah chat) .iqc jangan ganggu pacarku
.iqc jangan ganggu | Lynx decode | pesan yang dibalas
```

Versi lengkap (dengan list tema dan label media 📷/🎥/🏷️) ada di [`examples/baileys-plugin.js`](./examples/baileys-plugin.js).

---

## TypeScript

Typing sudah termasuk, nggak perlu `@types`.

```ts
import { render, type RenderOptions, type Theme } from 'iqc-maker'

const opts: RenderOptions = { text: 'halo', theme: 'dark-purple', scale: 2 }
const png: Buffer = await render(opts)
```

---

## FAQ & troubleshooting

**Render pertama lama?**
Wajar, karena font dan emoji diunduh dulu. Panggil `await preload()` saat bot start supaya pesan pertama langsung cepat.

**Emoji jadi kotak / beda gaya?**
Emoji map gagal diunduh (misalnya diblokir jaringan). Cek folder `cacheDir/emoji`, atau isi opsi `emoji` dengan path file lokal.

**`Error: Cannot find module '@napi-rs/canvas'` di Termux / Alpine.**
Jalankan ulang `npm install`. `@napi-rs/canvas` punya build untuk `linux-arm64` (Termux) dan `musl` (Alpine).

**Loader plugin bot error `Unexpected token`.**
Package ini sudah nggak pakai `||=`. Kalau loader-mu ikut mem-parse `node_modules`, update loader atau kecualikan folder `node_modules`.

**Bisa pakai di Next.js / Vercel?**
Bisa di route server (Node runtime, bukan Edge). Set `cacheDir: '/tmp/iqc-maker'` karena filesystem lain di Vercel read-only.

**Mau ukuran lebih tajam untuk stiker / HD?**
Pakai `scale: 2` (1180×2560) atau `format: 'webp'`.

---

## Kontributor

| Kontributor | Peran |
|---|---|
| **[Lynx Decode](https://github.com/Lynxcode-id)** | Maintainer: reply chat, font SF Pro, perbaikan spacing, sistem tema, tema WhatsApp iOS, versi npm |
| **[Ditzzx](https://github.com/Ditzzx-vibecoder)** | Pembuat pertama iQC canvas & penyedia emoji map Apple |

Ikon menu gaya `native` diadaptasi dari [Lucide](https://lucide.dev) (lisensi ISC).

Kalau memakai atau memodifikasi package ini, tolong tetap cantumkan nama para kontributor di atas. 🙏

---

## Lisensi

[MIT](./LICENSE) © 2026 Ditzzx & Lynx Decode
