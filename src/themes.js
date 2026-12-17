'use strict'

const { deepMerge, alpha, mix, lighten, darken, isObject } = require('./utils')
const { DEFAULT_THEME } = require('./constants')

function buildTheme(def = {}) {
    const mode = def.mode === 'dark' ? 'dark' : 'light'
    const dark = mode === 'dark'
    const accent = def.accent || (dark ? '#0a84ff' : '#3a8ee6')
    const gradient = def.background || (dark ? ['#000000', '#0b0b0c', '#141416'] : ['#f4f5f7', '#e9ebee', '#dfe2e6'])
    const highlight = def.highlight || (dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.9)')
    const blobs = def.blobs ? [...def.blobs] : [lighten(accent, 0.3), lighten(accent, 0.5), accent, darken(accent, 0.15)]
    if (blobs.length < 5) blobs.unshift(highlight)

    const ink = dark ? '#ffffff' : '#000000'
    const surface = def.surface || (dark ? '#262628' : '#ffffff')

    const base = {
        name: def.name || 'custom',
        label: def.label || def.name || 'Custom',
        mode,
        style: def.style || 'glass',
        category: def.category || 'custom',
        background: { image: null, gradient, blobs, chat: def.chat || null },
        statusBar: {
            style: def.statusBarStyle || 'notch',
            text: ink,
            inactive: alpha(ink, 0.3),
            battery: {
                body: alpha(ink, 0.035),
                border: alpha(ink, 0.5),
                cap: alpha(ink, 0.45),
                fill: ink,
                low: dark ? '#ff453a' : '#ff3b30',
                charging: dark ? '#30d158' : '#34c759',
                bolt: '#ffffff',
                boltStroke: 'rgba(0,0,0,0.55)',
            },
        },
        pill: {
            bg: dark ? '#2c2c2e' : '#ffffff',
            underlay: def.underlay || (dark ? alpha(accent, 0.35) : mix(accent, '#ffffff', 0.68)),
            shadow: dark ? 'rgba(0,0,0,0.45)' : alpha(accent, 0.28),
            plusBg: dark ? '#3a3a3c' : '#e7e7e9',
            plusIcon: dark ? '#aeaeb2' : '#7b7b80',
            border: null,
        },
        bubble: {
            bg: surface,
            text: ink,
            time: dark ? '#8e8e93' : '#7d7d82',
            shadow: dark ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.08)',
            mediaTimeBg: 'rgba(0,0,0,0.38)',
            mediaTimeText: '#ffffff',
            tail: true,
            outBg: dark ? mix(accent, '#000000', 0.55) : mix(accent, '#ffffff', 0.78),
            outText: ink,
            outTime: dark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.45)',
            tick: dark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.45)',
            tickRead: '#53bdeb',
        },
        reply: {
            bg: dark ? mix(surface, accent, 0.18) : mix(accent, '#ffffff', 0.9),
            bar: accent,
            name: dark ? lighten(accent, 0.25) : darken(accent, 0.08),
            text: dark ? '#b5b5ba' : '#5b5b60',
            outBg: dark ? alpha('#000000', 0.22) : alpha('#000000', 0.06),
            outBar: accent,
            outName: dark ? lighten(accent, 0.25) : darken(accent, 0.08),
            outText: dark ? '#cfd3d6' : '#4a4a4f',
        },
        menu: {
            shadow: dark ? 'rgba(0,0,0,0.45)' : alpha(darken(accent, 0.5), 0.08),
            overlay: dark ? 'rgba(28,28,30,0.62)' : 'rgba(0,0,0,0)',
            tintTop: alpha(accent, 0.02),
            tintBottom: alpha(accent, dark ? 0.08 : 0.1),
            sheen: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.30)',
            glow: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,1)',
            spec: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.22)',
            rimTop: dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.7)',
            rimBottom: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.22)',
            text: ink,
            icon: ink,
            danger: def.danger || (dark ? '#ff453a' : '#c10b27'),
            divider: dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)',
            card: dark ? alpha(mix(surface, '#000000', 0.15), 0.9) : 'rgba(255,255,255,0.88)',
            cardBorder: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
            separator: dark ? 'rgba(255,255,255,0.09)' : 'rgba(60,60,67,0.16)',
        },
    }
    return def.overrides ? deepMerge(base, def.overrides) : base
}

const L = (name, label, background, blobs, accent, extra = {}) =>
    ({ name, label, mode: 'light', background, blobs, accent, ...extra })
const D = (name, label, background, blobs, accent, extra = {}) =>
    ({ name, label, mode: 'dark', background, blobs, accent, ...extra })

const WHATSAPP = [
    D('whatsapp', 'WhatsApp iOS Dark', ['#0b0b0d', '#0b0b0d', '#0b0b0d'], ['#0b0b0d', '#0b0b0d', '#0b0b0d', '#0b0b0d'], '#21c063', {
        style: 'native',
        statusBarStyle: 'classic',
        highlight: 'rgba(0,0,0,0)',
        surface: '#1f1f22',
        danger: '#ff453a',
        chat: {
            header: '#151517', avatar: '#2c2c2e', accent: '#163a5c',
            incoming: '#2a2a2d', outgoing: '#0d4a3e', blur: 16, overlay: 'rgba(0,0,0,0.38)',
        },
        overrides: {
            statusBar: { battery: { fill: '#ffffff', charging: '#34c759', border: 'rgba(255,255,255,0.55)', cap: 'rgba(255,255,255,0.55)' } },
            pill: { bg: '#1c1c1e', underlay: null, shadow: 'rgba(0,0,0,0.5)', plusBg: '#3a3a3c', plusIcon: '#c7c7cc', border: 'rgba(255,255,255,0.08)' },
            bubble: { bg: '#1f1f22', text: '#ffffff', time: '#8d8d92', shadow: 'rgba(0,0,0,0.3)', tail: false, outBg: '#005c4b', outText: '#ffffff', outTime: 'rgba(255,255,255,0.6)', tick: 'rgba(255,255,255,0.6)', tickRead: '#53bdeb' },
            reply: { bg: '#2a2a2e', bar: '#21c063', name: '#21c063', text: '#a8a8ad', outBg: '#025144', outBar: '#06cf9c', outName: '#06cf9c', outText: '#b9d6cf' },
            menu: {
                card: 'rgba(30,30,32,0.9)', cardBorder: 'rgba(255,255,255,0.06)', separator: 'rgba(255,255,255,0.09)',
                text: '#ffffff', icon: '#ffffff', danger: '#ff453a', shadow: 'rgba(0,0,0,0.55)',
            },
        },
    }),
    L('whatsapp-light', 'WhatsApp iOS Light', ['#f2ede6', '#f2ede6', '#f2ede6'], ['#f2ede6', '#f2ede6', '#f2ede6', '#f2ede6'], '#1fa855', {
        style: 'native',
        statusBarStyle: 'classic',
        highlight: 'rgba(0,0,0,0)',
        danger: '#ff3b30',
        chat: {
            header: '#f7f7f7', avatar: '#d1d1d6', accent: '#b9d7f5',
            incoming: '#ffffff', outgoing: '#d6f5cc', blur: 16, overlay: 'rgba(255,255,255,0.2)',
        },
        overrides: {
            statusBar: { battery: { fill: '#000000', charging: '#34c759' } },
            pill: { bg: '#ffffff', underlay: null, shadow: 'rgba(0,0,0,0.12)', plusBg: '#ececee', plusIcon: '#6d6d72', border: 'rgba(0,0,0,0.05)' },
            bubble: { bg: '#ffffff', text: '#000000', time: '#8a8a8e', shadow: 'rgba(0,0,0,0.08)', tail: false, outBg: '#d9fdd3', outText: '#111b21', outTime: '#667781', tick: '#667781', tickRead: '#53bdeb' },
            reply: { bg: '#f1f1f3', bar: '#1fa855', name: '#1fa855', text: '#6b6b70', outBg: '#cfeec8', outBar: '#06cf9c', outName: '#1fa855', outText: '#4f6b5b' },
            menu: {
                card: 'rgba(255,255,255,0.92)', cardBorder: 'rgba(0,0,0,0.04)', separator: 'rgba(60,60,67,0.16)',
                text: '#000000', icon: '#000000', danger: '#ff3b30', shadow: 'rgba(0,0,0,0.12)',
            },
        },
    }),
]

const COLORS = [
    L('blue', 'Blue', ['#e8f4fa', '#d4ebf8', '#bfe0f6'], ['#5dade2', '#85c1e9', '#3498db', '#2e86c1'], '#3a8ee6', { underlay: '#b6dff4' }),
    L('pink', 'Pink', ['#fdeef4', '#fadbe8', '#f7c8dc'], ['#f48fb1', '#f8bbd0', '#ec407a', '#d81b60'], '#e84a8a', { underlay: '#f8cfe0' }),
    L('red', 'Red', ['#fdecec', '#fad4d4', '#f6bcbc'], ['#ef5350', '#f28b82', '#e53935', '#c62828'], '#e53935'),
    L('orange', 'Orange', ['#fff3e6', '#ffe2c4', '#ffd1a3'], ['#ffa726', '#ffcc80', '#fb8c00', '#ef6c00'], '#f57c00'),
    L('yellow', 'Yellow', ['#fffbe6', '#fff3c2', '#ffe999'], ['#ffd54f', '#ffe082', '#fbc02d', '#f9a825'], '#d49b00'),
    L('lime', 'Lime', ['#f7fce8', '#ecf8c8', '#e0f3a6'], ['#c0ca33', '#dce775', '#afb42b', '#9e9d24'], '#8fa31e'),
    L('green', 'Green', ['#eaf7ee', '#d3efdc', '#bce6c9'], ['#66bb6a', '#a5d6a7', '#43a047', '#2e7d32'], '#2e9d4f'),
    L('mint', 'Mint', ['#e9fbf5', '#d0f5e8', '#b6eedb'], ['#4dd0a8', '#99e6cd', '#26b88f', '#1a9c78'], '#1fae86'),
    L('teal', 'Teal', ['#e6f6f6', '#ccecec', '#b2e2e2'], ['#26a69a', '#80cbc4', '#00897b', '#00695c'], '#00897b'),
    L('cyan', 'Cyan', ['#e6fbfd', '#c9f3f9', '#abebf4'], ['#26c6da', '#80deea', '#00acc1', '#00838f'], '#00a5bb'),
    L('navy', 'Navy', ['#e9edf6', '#d3dbed', '#bcc8e3'], ['#5c6bc0', '#9fa8da', '#3949ab', '#1a237e'], '#283593'),
    L('indigo', 'Indigo', ['#eeedfb', '#dcdaf6', '#c9c6f1'], ['#7986cb', '#c5cae9', '#5c6bc0', '#3f51b5'], '#4f5bd5'),
    L('purple', 'Purple', ['#f3ecfa', '#e6d6f5', '#d8c0ef'], ['#ab47bc', '#ce93d8', '#8e24aa', '#6a1b9a'], '#8e44ad'),
    L('lavender', 'Lavender', ['#f5f2fd', '#e9e2fa', '#ddd2f7'], ['#9f8fe6', '#c5b8f2', '#7e6bd6', '#6552c4'], '#7461d1'),
    L('magenta', 'Magenta', ['#fceaf8', '#f8d2f0', '#f3bae8'], ['#e040fb', '#ea80fc', '#d500f9', '#aa00ff'], '#c2185b'),
    L('peach', 'Peach', ['#fff1ea', '#ffe0d1', '#ffcfb8'], ['#ffab91', '#ffccbc', '#ff8a65', '#f4511e'], '#f26b4a'),
    L('brown', 'Brown', ['#f6efe9', '#ecdccf', '#e1c9b5'], ['#a1887f', '#bcaaa4', '#8d6e63', '#6d4c41'], '#795548'),
    L('gray', 'Gray', ['#f4f5f7', '#e7e9ec', '#d9dce1'], ['#9aa0a6', '#c4c7cc', '#80868b', '#5f6368'], '#6b7280'),
    L('white', 'White', ['#ffffff', '#f7f7f8', '#efeff1'], ['#e5e5ea', '#f2f2f7', '#d1d1d6', '#c7c7cc'], '#007aff', { underlay: '#e5e5ea' }),
    L('gold', 'Gold', ['#fbf6e6', '#f4e8c1', '#ecd99a'], ['#d4af37', '#e6c866', '#c19b2e', '#a67c00'], '#b8860b'),
    L('silver', 'Silver', ['#f6f7f9', '#e8ebef', '#dadee4'], ['#b0b8c1', '#d0d5db', '#909aa5', '#717c88'], '#7b8794'),
    L('rosegold', 'Rose Gold', ['#fcefee', '#f6dcd8', '#efc8c1'], ['#e0a899', '#ecc4b9', '#c98b7a', '#b76e5d'], '#b76e79'),
]

const MONO_DARK = [
    D('black', 'Black', ['#000000', '#0a0a0a', '#121212'], ['#1c1c1e', '#2c2c2e', '#1c1c1e', '#2c2c2e'], '#a1a1a6', { surface: '#1f1f21' }),
    D('dark', 'Dark (iOS)', ['#0b0b0c', '#111113', '#18181b'], ['#1d2a3a', '#232326', '#16324f', '#1c1c1e'], '#0a84ff'),
    D('amoled', 'AMOLED', ['#000000', '#000000', '#000000'], ['#000000', '#000000', '#000000', '#000000'], '#8e8e93', {
        highlight: 'rgba(0,0,0,0)', surface: '#161618', underlay: 'rgba(255,255,255,0.08)',
    }),
    D('graphite', 'Graphite', ['#1a1b1e', '#202125', '#26282c'], ['#3a3c42', '#2f3136', '#45484f', '#33363b'], '#9aa0a6'),
    D('onyx', 'Onyx', ['#050505', '#0d0d0f', '#151518'], ['#2a2a2e', '#1e1e22', '#38383d', '#242428'], '#c7c7cc'),
]

const EARTH = [
    L('ocean', 'Ocean', ['#e3f4fb', '#c8e8f5', '#a9daf0'], ['#1e88e5', '#4fc3f7', '#0277bd', '#01579b'], '#0277bd', { category: 'earth' }),
    L('sky', 'Sky', ['#f0f8ff', '#dcefff', '#c6e5ff'], ['#90caf9', '#bbdefb', '#64b5f6', '#42a5f5'], '#2196f3', { category: 'earth' }),
    L('sunrise', 'Sunrise', ['#fff6e8', '#ffe6cc', '#ffd6e0'], ['#ffb74d', '#ffe0b2', '#f48fb1', '#ff8a65'], '#f57c4b', { category: 'earth' }),
    L('sunset', 'Sunset', ['#fff0e6', '#ffd9cc', '#f3c6e0'], ['#ff7043', '#ffab91', '#ec407a', '#8e24aa'], '#e8505b', { category: 'earth' }),
    L('beach', 'Beach', ['#fdf8ec', '#f5ecd2', '#d7f0f4'], ['#4dd0e1', '#f3e0a8', '#26c6da', '#e6c27a'], '#00a0b0', { category: 'earth' }),
    L('coral', 'Coral Reef', ['#fff0ee', '#ffdcd6', '#d9f4f2'], ['#ff7f6e', '#ffb3a7', '#26a69a', '#ff5a47'], '#f2604e', { category: 'earth' }),
    L('lagoon', 'Lagoon', ['#e6faf8', '#c7f2ee', '#a6e9e3'], ['#1de9b6', '#64ffda', '#00bfa5', '#00897b'], '#00a99d', { category: 'earth' }),
    L('glacier', 'Glacier', ['#f2fbff', '#e1f5fe', '#cdeefd'], ['#b3e5fc', '#e1f5fe', '#81d4fa', '#4fc3f7'], '#2aa7d9', { category: 'earth' }),
    L('arctic', 'Arctic', ['#f7fbfd', '#ebf3f8', '#dde9f1'], ['#cfd8dc', '#eceff1', '#b0bec5', '#90a4ae'], '#5d8aa8', { category: 'earth' }),
    L('forest', 'Forest', ['#ecf5ec', '#d6e9d4', '#bfdcbc'], ['#558b2f', '#9ccc65', '#33691e', '#1b5e20'], '#2e7d32', { category: 'earth' }),
    L('jungle', 'Jungle', ['#eef8e8', '#d8efcc', '#c0e6ae'], ['#7cb342', '#aed581', '#388e3c', '#00695c'], '#3b8c3a', { category: 'earth' }),
    L('moss', 'Moss', ['#f2f5e9', '#e3eacf', '#d3dfb4'], ['#8a9a5b', '#b5c27f', '#6b7d3a', '#556b2f'], '#5f7a2f', { category: 'earth' }),
    L('matcha', 'Matcha', ['#f3f8ea', '#e4efcf', '#d4e6b3'], ['#9bbf5a', '#c5dc94', '#7ea843', '#5e8a2a'], '#6c9a35', { category: 'earth' }),
    L('meadow', 'Meadow', ['#f4fbe9', '#e5f5cd', '#fff3c2'], ['#9ccc65', '#fff176', '#7cb342', '#ffd54f'], '#689f38', { category: 'earth' }),
    L('spring', 'Spring', ['#f6fcef', '#fce4ec', '#e8f5e9'], ['#a5d6a7', '#f8bbd0', '#81c784', '#f48fb1'], '#43a047', { category: 'earth' }),
    L('sakura', 'Sakura', ['#fff4f7', '#ffe4ec', '#ffd3e0'], ['#f8a5c2', '#ffd1dc', '#f78fb3', '#e66a92'], '#e05a87', { category: 'earth' }),
    L('lavenderfield', 'Lavender Field', ['#f6f2fc', '#e7ddf7', '#eef3e2'], ['#b39ddb', '#d1c4e9', '#9575cd', '#9ccc65'], '#7e57c2', { category: 'earth' }),
    L('sunflower', 'Sunflower', ['#fffbe3', '#fff1b8', '#ffe68c'], ['#ffca28', '#ffe57f', '#ffb300', '#8d6e63'], '#e09b00', { category: 'earth' }),
    L('autumn', 'Autumn', ['#fdf3e7', '#f8e0c4', '#f2cba0'], ['#e67e22', '#f0b27a', '#c0392b', '#a04000'], '#c4561b', { category: 'earth' }),
    L('desert', 'Desert', ['#fbf4e8', '#f3e3c7', '#eacfa3'], ['#d7a86e', '#ecd2a6', '#c18f4f', '#a0703a'], '#b07a3b', { category: 'earth' }),
    L('savanna', 'Savanna', ['#fbf6e3', '#f2e6bd', '#e8d597'], ['#d4b04a', '#e9d48a', '#b8913a', '#8d6e2f'], '#a8862b', { category: 'earth' }),
    L('canyon', 'Canyon', ['#fbeee6', '#f3d6c3', '#eabd9f'], ['#d35400', '#e59866', '#a04000', '#7e3b1c'], '#b5501f', { category: 'earth' }),
    L('earth', 'Earth', ['#f5f0e8', '#e6dccb', '#dde6d0'], ['#8d6e63', '#a5d6a7', '#6d4c41', '#558b2f'], '#6d5a3f', { category: 'earth' }),
    L('clay', 'Clay', ['#f9efea', '#efdbd0', '#e4c6b6'], ['#c97b5a', '#e0ab92', '#b0613e', '#8f4a2c'], '#a65a3a', { category: 'earth' }),
    L('stone', 'Stone', ['#f3f2ef', '#e4e2dd', '#d5d2cb'], ['#a8a29e', '#d6d3d1', '#8c8580', '#6f6964'], '#78716c', { category: 'earth' }),
    L('mocha', 'Mocha', ['#f5eee8', '#e7d8cc', '#d9c2b0'], ['#a47551', '#c9a789', '#8b5e3c', '#6f4a2f'], '#7b5236', { category: 'earth' }),
    L('cherry', 'Cherry', ['#fdebef', '#f9d0d9', '#f4b5c3'], ['#d81b60', '#f06292', '#ad1457', '#880e4f'], '#c2185b', { category: 'earth' }),
    L('grape', 'Grape', ['#f4ebf7', '#e6d2ee', '#d8b9e5'], ['#8e44ad', '#bb8fce', '#6c3483', '#512e5f'], '#7d3c98', { category: 'earth' }),
    L('lemon', 'Lemon', ['#fffde8', '#fff9c4', '#fff59d'], ['#fff176', '#fff9c4', '#ffee58', '#c0ca33'], '#b5a600', { category: 'earth' }),
    L('rainbow', 'Rainbow', ['#fff0f0', '#f0f7ff', '#f3fff0'], ['#ff8a80', '#ffd180', '#80d8ff', '#b388ff'], '#7c4dff', { category: 'earth' }),
    D('aurora', 'Aurora', ['#04121a', '#071d26', '#0b1830'], ['#00e5a0', '#2979ff', '#7c4dff', '#00bfa5'], '#1de9b6', { category: 'earth' }),
    D('galaxy', 'Galaxy', ['#0a0614', '#120a24', '#1a0e33'], ['#7c4dff', '#e040fb', '#3d5afe', '#651fff'], '#b388ff', { category: 'earth' }),
    D('midnight', 'Midnight', ['#050a18', '#0a1228', '#0e1a38'], ['#1a237e', '#283593', '#0d47a1', '#1a2a6c'], '#5c8dff', { category: 'earth' }),
    D('twilight', 'Twilight', ['#120d24', '#1c1436', '#2a1b46'], ['#5e35b1', '#ec407a', '#3949ab', '#8e24aa'], '#b388ff', { category: 'earth' }),
    D('volcano', 'Volcano', ['#120605', '#1c0a07', '#26100a'], ['#ff3d00', '#ff6e40', '#dd2c00', '#bf360c'], '#ff6e40', { category: 'earth' }),
    D('deepsea', 'Deep Sea', ['#020d16', '#041a2a', '#06253b'], ['#006064', '#00838f', '#01579b', '#004d40'], '#26c6da', { category: 'earth' }),
    D('nightforest', 'Night Forest', ['#06110a', '#0a1a10', '#0f2416'], ['#1b5e20', '#2e7d32', '#004d40', '#33691e'], '#66bb6a', { category: 'earth' }),
    D('storm', 'Storm', ['#0d1014', '#141a20', '#1b232b'], ['#37474f', '#546e7a', '#263238', '#455a64'], '#90a4ae', { category: 'earth' }),
    D('eclipse', 'Eclipse', ['#000000', '#0b0704', '#140c06'], ['#ff9100', '#3e2723', '#ff6d00', '#1a1a1a'], '#ffab40', { category: 'earth' }),
    D('nebula', 'Nebula', ['#0d0718', '#170b26', '#200f34'], ['#ff4081', '#7c4dff', '#f50057', '#536dfe'], '#ff80ab', { category: 'earth' }),
]

function darkVariant(def) {
    const a = def.accent
    return {
        name: 'dark-' + def.name,
        label: 'Dark ' + def.label,
        mode: 'dark',
        category: 'colors-dark',
        accent: lighten(a, 0.12),
        background: [mix(a, '#000000', 0.94), mix(a, '#000000', 0.9), mix(a, '#000000', 0.85)],
        blobs: def.blobs.map(c => alpha(c, 0.32)),
        surface: mix(a, '#1c1c1e', 0.9),
    }
}

const DEFINITIONS = [
    ...WHATSAPP.map(d => ({ ...d, category: 'whatsapp' })),
    ...COLORS.map(d => ({ ...d, category: 'colors' })),
    ...COLORS.filter(d => !['white', 'gray', 'silver'].includes(d.name)).map(darkVariant),
    ...MONO_DARK.map(d => ({ ...d, category: 'dark' })),
    ...EARTH,
]

const THEMES = new Map(DEFINITIONS.map(d => [d.name, buildTheme(d)]))

const ALIASES = new Map(Object.entries({
    biru: 'blue', 'biru-tua': 'navy', 'biru-muda': 'sky', merah: 'red', jingga: 'orange', oren: 'orange', oranye: 'orange',
    kuning: 'yellow', hijau: 'green', 'hijau-muda': 'mint', tosca: 'teal', toska: 'teal', ungu: 'purple', lembayung: 'lavender',
    'merah-muda': 'pink', coklat: 'brown', cokelat: 'brown', abu: 'gray', 'abu-abu': 'gray', grey: 'gray', putih: 'white',
    hitam: 'black', item: 'black', gelap: 'dark', emas: 'gold', perak: 'silver', laut: 'ocean', langit: 'sky', pantai: 'beach',
    hutan: 'forest', gurun: 'desert', gunung: 'volcano', senja: 'sunset', fajar: 'sunrise', malam: 'midnight', galaksi: 'galaxy',
    default: 'whatsapp', bawaan: 'whatsapp', wa: 'whatsapp', 'wa-dark': 'whatsapp', 'whatsapp-dark': 'whatsapp',
    'wa-light': 'whatsapp-light', 'wa-terang': 'whatsapp-light', 'whatsapp-terang': 'whatsapp-light',
    light: 'white', ios: 'dark', violet: 'purple', rose: 'rosegold',
}))

const normalize = name => String(name || '').trim().toLowerCase().replace(/[\s_]+/g, '-')

function resolveName(name) {
    const n = normalize(name)
    if (THEMES.has(n)) return n
    if (ALIASES.has(n)) return ALIASES.get(n)
    const m = n.match(/^(?:dark|gelap)-(.+)$/) || n.match(/^(.+)-(?:dark|gelap)$/)
    if (m) {
        const inner = ALIASES.get(m[1]) || m[1]
        if (THEMES.has('dark-' + inner)) return 'dark-' + inner
    }
    return null
}

function getTheme(theme, overrides) {
    let base
    if (isObject(theme)) {
        base = theme.background && Array.isArray(theme.background) ? buildTheme(theme) : deepMerge(THEMES.get(DEFAULT_THEME), theme)
    } else {
        const key = resolveName(theme || DEFAULT_THEME)
        if (!key) throw new RangeError(`[iqc-maker] Tema "${theme}" tidak ditemukan. Lihat listThemes().`)
        base = THEMES.get(key)
    }
    return overrides ? deepMerge(base, overrides) : deepMerge(base)
}

function registerTheme(name, theme) {
    const key = normalize(name)
    if (!key) throw new TypeError('[iqc-maker] Nama tema wajib diisi')
    const built = isObject(theme) && Array.isArray(theme.background) ? buildTheme({ ...theme, name: key }) : deepMerge(getTheme(theme && theme.extends ? theme.extends : DEFAULT_THEME), theme, { name: key })
    delete built.extends
    THEMES.set(key, built)
    return built
}

function createTheme(base, overrides) {
    return getTheme(base, overrides)
}

function listThemes(filter) {
    const all = [...THEMES.values()].map(t => ({ name: t.name, label: t.label, mode: t.mode, category: t.category }))
    if (!filter) return all
    return all.filter(t => t.category === filter || t.mode === filter)
}

module.exports = { buildTheme, getTheme, createTheme, registerTheme, listThemes, resolveName, THEMES, ALIASES }
