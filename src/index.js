'use strict'

const { LAYOUT, LOCALES, DEFAULT_REACTIONS, DEFAULTS } = require('./constants')
const { getTheme, createTheme, buildTheme, registerTheme, listThemes, resolveName } = require('./themes')
const { defaultCacheDir, ensureFonts, ensureEmoji, loadInputImage, clearCache } = require('./assets')
const { paint } = require('./render')
const { deepMerge } = require('./utils')
const pkg = require('../package.json')

const FORMATS = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', webp: 'webp', avif: 'avif' }

const ME = ['me', 'self', 'kita', 'saya', 'right', 'kanan', 'out', 'outgoing']
const MODES = { plain: 1, round: 1, pointed: 2, sharp: 2, runcing: 2, avatar: 3, pp: 3 }

function resolveSide(v) {
    return ME.includes(String(v || '').toLowerCase()) ? 'right' : 'left'
}

function resolveMode(v) {
    const n = Number(v)
    if (n === 1 || n === 2 || n === 3) return n
    return MODES[String(v || '').toLowerCase()] || 1
}

function resolveTicks(v) {
    if (v === false || v === null || v === 'none' || v === 'off') return false
    const s = String(v || 'read').toLowerCase()
    return s === 'sent' || s === 'delivered' ? s : 'read'
}

function currentTime(timeZone) {
    try {
        return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }).replace(':', '.')
    } catch {
        const d = new Date()
        return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`
    }
}

class IQC {
    constructor(options = {}) {
        this.options = deepMerge(DEFAULTS, { cacheDir: defaultCacheDir(), timeout: 60000, offline: false, logger: null }, options)
    }

    get version() {
        return pkg.version
    }

    _assetOpts(o) {
        const logger = o.logger === false ? null : typeof o.logger === 'function' ? o.logger : msg => process.emitWarning(msg, 'IQCMakerWarning')
        return { cacheDir: o.cacheDir, fonts: o.fonts, emoji: o.emoji, offline: o.offline, timeout: o.timeout, logger, android: o.androidEmoji }
    }

    async preload(options = {}) {
        const o = deepMerge(this.options, options)
        const a = this._assetOpts(o)
        const [families, emojiMap] = await Promise.all([ensureFonts(a), ensureEmoji(a)])
        return {
            fonts: { regular: Boolean(families.regular), semibold: Boolean(families.semibold), bold: Boolean(families.bold), fallback: Boolean(families.fallback) },
            emoji: Object.keys(emojiMap).length,
            cacheDir: o.cacheDir,
        }
    }

    async render(input = {}) {
        if (typeof input === 'string') input = { text: input }
        const o = deepMerge(this.options, input)
        const text = o.text == null ? '' : String(o.text)
        if (!text.trim() && !o.image) throw new TypeError('[iqc-maker] Isi `text` atau `image` wajib diisi')

        const format = FORMATS[String(o.format).toLowerCase()]
        if (!format) throw new RangeError(`[iqc-maker] Format "${o.format}" tidak didukung (png | jpeg | webp | avif)`)

        const scale = Math.max(0.25, Math.min(4, Number(o.scale) || 1))
        const theme = getTheme(o.theme, o.colors)
        if (o.background) theme.background = deepMerge(theme.background, typeof o.background === 'string' || Buffer.isBuffer(o.background) ? { image: o.background } : o.background)

        const a = this._assetOpts(o)
        const [families, emojiMap] = await Promise.all([ensureFonts(a), ensureEmoji(a)])

        let image = null
        if (o.image) {
            try { image = await loadInputImage(o.image, o.timeout) }
            catch (e) {
                if (!text.trim()) throw new Error(`[iqc-maker] Gambar gagal dimuat: ${e.message}`)
                if (a.logger) a.logger(`gambar gagal dimuat, lanjut teks saja: ${e.message}`)
            }
        }

        const bubbleMode = resolveMode(o.bubbleMode)
        const side = resolveSide(o.from)
        let avatarImage = null
        if (bubbleMode === 3 && side === 'left' && o.avatar) {
            try { avatarImage = await loadInputImage(o.avatar, o.timeout) }
            catch (e) { if (a.logger) a.logger(`avatar gagal dimuat: ${e.message}`) }
        }

        const locale = LOCALES[String(o.locale).toLowerCase()] || LOCALES.id
        const labels = { ...locale, ...(o.labels || {}) }
        const reactions = Array.isArray(o.reactions) && o.reactions.length ? o.reactions : DEFAULT_REACTIONS

        const canvas = await paint({
            text,
            image,
            reply: o.reply && (o.reply.name || o.reply.text) ? o.reply : null,
            time: o.time || currentTime(o.timeZone),
            bubbleTime: o.bubbleTime,
            network: o.network,
            signal: o.signal,
            battery: o.battery,
            charging: o.charging,
            carrier: o.carrier,
            wifi: o.wifi,
            batteryPercent: o.batteryPercent,
            side,
            bubbleMode,
            name: o.name,
            avatarImage,
            nameColor: o.nameColor,
            avatarColor: o.avatarColor,
            ticks: resolveTicks(o.ticks),
            emojiOpts: { android: o.androidEmoji === false ? false : o.androidEmoji, cacheDir: o.cacheDir, offline: o.offline, timeout: o.timeout, logger: a.logger },
            style: o.style,
            statusBarStyle: o.statusBarStyle,
            reactions,
            statusBar: o.statusBar,
            reactionBar: o.reactionBar,
            menu: o.menu,
            theme,
            families,
            emojiMap,
            labels,
            scale,
            timeout: o.timeout,
        })

        if (o.output === 'canvas') return canvas
        return format === 'png' ? canvas.encode('png') : canvas.encode(format, Math.max(1, Math.min(100, Number(o.quality) || 92)))
    }
}

const shared = new IQC()

const render = input => shared.render(input)
const preload = options => shared.preload(options)
const configure = options => { shared.options = deepMerge(shared.options, options); return shared }

module.exports = {
    IQC,
    render,
    preload,
    configure,
    getTheme,
    createTheme,
    buildTheme,
    registerTheme,
    listThemes,
    resolveTheme: resolveName,
    clearCache,
    locales: LOCALES,
    defaultReactions: DEFAULT_REACTIONS,
    layout: LAYOUT,
    version: pkg.version,
}
module.exports.default = module.exports
