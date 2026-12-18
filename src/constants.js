'use strict'

const LAYOUT = Object.freeze({
    W: 590,
    H: 1280,
    margin: 22,
    status: { x: 80, y: 40 },
    pill: {
        x: 22, y: 517, w: 461, h: 76, r: 38, cy: 555, size: 43, gap: 10,
        xs: [57, 116, 175, 234, 293, 352, 407],
        plus: { cx: 445, cy: 555, r: 24 },
    },
    bubble: {
        anchor: 673, r: 20, sharp: 3, maxW: 468, maxH: 515, minW: 80,
        padL: 16, padR: 12, padT: 9, padB: 8,
        fontSize: 22.5, lineH: 29, base: 0.35,
        tsSize: 15, tsGap: 12, tsRow: 16, tsLift: 2,
        imgMinW: 240, imgMaxW: 360, imgMinH: 140,
        nameSize: 19, nameH: 25, tickW: 17, tickGap: 3,
        avatar: { size: 40, gap: 14 },
        reply: {
            m: 5, padL: 16, padR: 12, padT: 8, padB: 9, gap: 1, r: 12, barW: 4.5,
            nameSize: 18, nameH: 23, textSize: 17.5, lineH: 22, maxLines: 2,
        },
    },
    menu: {
        x: 22, y: 691, w: 342, h: 385, r: 40, iconCx: 71, labelX: 105, fontSize: 23,
        rows: [
            { y: 732, key: 'reply', icon: 'reply' },
            { y: 787, key: 'forward', icon: 'forward' },
            { y: 842, key: 'copy', icon: 'copy' },
            { y: 898, key: 'star', icon: 'star' },
            { y: 954, key: 'delete', icon: 'trash', danger: true },
            { divider: 994, x1: 55, x2: 332 },
            { y: 1035, key: 'more', icon: 'more' },
        ],
    },
    native: {
        menu: {
            top: 20, w: 372, r: 20, rowH: 64, gap: 12,
            labelPad: 24, iconPad: 41, fontSize: 21.5, weight: 'regular',
            rows: [
                { key: 'reply', icon: 'reply' },
                { key: 'forward', icon: 'forward' },
                { key: 'copy', icon: 'copy' },
                { key: 'star', icon: 'star' },
                { key: 'delete', icon: 'trash', danger: true },
            ],
            more: { key: 'more', icon: 'more' },
        },
        chat: [
            ['outgoing', 318, 128, 272, 160],
            ['incoming', 6, 318, 220, 40],
            ['incoming', 6, 378, 480, 84],
            ['outgoing', 88, 492, 502, 172],
            ['incoming', 6, 690, 250, 40],
            ['outgoing', 390, 760, 200, 280],
            ['incoming', 6, 1066, 300, 60],
        ],
    },
    blobs: [
        { x: 0, y: 330, w: 350, h: 150, r: 40, blur: 50 },
        { x: 175, y: 205, w: 385, h: 115, r: 30, blur: 44 },
        { x: 410, y: 495, w: 180, h: 65, r: 28, blur: 40 },
        { x: 395, y: 640, w: 185, h: 150, r: 40, blur: 44 },
        { x: 405, y: 855, w: 170, h: 95, r: 34, blur: 40 },
    ],
})

const LOCALES = Object.freeze({
    id: { reply: 'Balas', forward: 'Teruskan', copy: 'Salin', star: 'Beri bintang', delete: 'Hapus', more: 'Lainnya...' },
    en: { reply: 'Reply', forward: 'Forward', copy: 'Copy', star: 'Star', delete: 'Delete', more: 'More...' },
    ms: { reply: 'Balas', forward: 'Majukan', copy: 'Salin', star: 'Bintangkan', delete: 'Padam', more: 'Lagi...' },
    jv: { reply: 'Bales', forward: 'Terusna', copy: 'Salin', star: 'Wenehi lintang', delete: 'Busak', more: 'Liyane...' },
    su: { reply: 'Bales', forward: 'Teraskeun', copy: 'Salin', star: 'Béntangan', delete: 'Pupus', more: 'Lianna...' },
    es: { reply: 'Responder', forward: 'Reenviar', copy: 'Copiar', star: 'Destacar', delete: 'Eliminar', more: 'Más...' },
    pt: { reply: 'Responder', forward: 'Encaminhar', copy: 'Copiar', star: 'Favoritar', delete: 'Apagar', more: 'Mais...' },
    ar: { reply: 'رد', forward: 'إعادة توجيه', copy: 'نسخ', star: 'تمييز بنجمة', delete: 'حذف', more: 'المزيد...' },
    ja: { reply: '返信', forward: '転送', copy: 'コピー', star: 'スター', delete: '削除', more: 'その他...' },
})

const DEFAULT_REACTIONS = Object.freeze(['😈', '🥱', '⚡', '🔥', '😒', '😹', '🤭'])

const DEFAULT_THEME = 'whatsapp'

const DEFAULTS = Object.freeze({
    theme: 'whatsapp',
    locale: 'id',
    network: '4G',
    signal: 4,
    battery: 90,
    charging: true,
    timeZone: 'Asia/Jakarta',
    format: 'png',
    quality: 92,
    scale: 1,
    from: 'other',
    bubbleMode: 1,
    ticks: 'read',
    androidEmoji: true,
    carrier: 'INDOSAT',
    wifi: true,
    batteryPercent: true,
})

const SOURCES = Object.freeze({
    fontBases: [
        'https://cdn.jsdelivr.net/gh/sahibjotsaggu/San-Francisco-Pro-Fonts@master/',
        'https://raw.githubusercontent.com/sahibjotsaggu/San-Francisco-Pro-Fonts/master/',
    ],
    fonts: { regular: 'SF-Pro-Text-Regular.otf', semibold: 'SF-Pro-Text-Semibold.otf', bold: 'SF-Pro-Text-Bold.otf' },
    fontFallback: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2',
    emoji: 'https://media.githubusercontent.com/media/Ditzzx-vibecoder/entahlah/main/emoji-apple.json',
})

module.exports = { LAYOUT, LOCALES, DEFAULT_REACTIONS, DEFAULTS, DEFAULT_THEME, SOURCES }
