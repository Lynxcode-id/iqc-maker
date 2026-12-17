'use strict'

const os = require('os')
const { promises: fs, existsSync } = require('fs')
const { dirname, join, isAbsolute } = require('path')
const { GlobalFonts, loadImage } = require('@napi-rs/canvas')
const { SOURCES } = require('./constants')

const FAMILY = { regular: 'IQCMakerRegular', semibold: 'IQCMakerSemibold', bold: 'IQCMakerBold' }
const FALLBACK_FAMILY = 'IQCMakerFallback'

const registered = new Set()
const fontJobs = new Map()
const emojiJobs = new Map()
let emojiImages = new WeakMap()
const androidMissing = new Map()

const defaultCacheDir = () => process.env.IQC_MAKER_CACHE || join(os.homedir() || os.tmpdir(), '.cache', 'iqc-maker')
const rawUrl = u => u.replace(/^https?:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//, 'https://raw.githubusercontent.com/$1/')
const isUrl = v => typeof v === 'string' && /^https?:\/\//i.test(v)

async function fetchBuffer(url, timeout = 60000) {
    if (typeof fetch !== 'function') throw new Error('[iqc-maker] Butuh Node.js >= 18 (global fetch)')
    const res = await fetch(rawUrl(url), {
        headers: { 'User-Agent': 'Mozilla/5.0 iqc-maker' },
        redirect: 'follow',
        signal: AbortSignal.timeout(timeout),
    })
    if (!res.ok) throw new Error(`[iqc-maker] ${res.status} ${res.statusText} — ${url}`)
    return Buffer.from(await res.arrayBuffer())
}

async function cachedDownload(url, dest, timeout) {
    if (existsSync(dest)) return dest
    const buf = await fetchBuffer(url, timeout)
    await fs.mkdir(dirname(dest), { recursive: true })
    const tmp = `${dest}.${process.pid}.${Date.now()}.part`
    await fs.writeFile(tmp, buf)
    await fs.rename(tmp, dest)
    return dest
}

function registerFont(path, family) {
    try {
        const key = GlobalFonts.registerFromPath(path, family)
        return Boolean(key) || GlobalFonts.has(family)
    } catch {
        return false
    }
}

async function resolveLocal(src, cacheDir, name, timeout) {
    if (Buffer.isBuffer(src)) {
        const dest = join(cacheDir, 'custom', name)
        await fs.mkdir(dirname(dest), { recursive: true })
        await fs.writeFile(dest, src)
        return dest
    }
    if (isUrl(src)) return cachedDownload(src, join(cacheDir, 'custom', name), timeout)
    return isAbsolute(src) ? src : join(process.cwd(), src)
}

async function loadFonts(opts) {
    const { cacheDir, fonts = {}, offline, timeout, logger } = opts
    const families = {}

    for (const weight of Object.keys(FAMILY)) {
        const family = `${FAMILY[weight]}_${hashKey(fonts[weight] || 'default')}`
        if (registered.has(family)) { families[weight] = family; continue }

        if (fonts[weight]) {
            try {
                const p = await resolveLocal(fonts[weight], cacheDir, `${weight}-${hashKey(fonts[weight])}.font`, timeout)
                if (registerFont(p, family)) { registered.add(family); families[weight] = family; continue }
            } catch (e) { logger?.(`font custom ${weight} gagal: ${e.message}`) }
        }

        const file = SOURCES.fonts[weight]
        const dest = join(cacheDir, 'fonts', file)
        if (existsSync(dest) && registerFont(dest, family)) { registered.add(family); families[weight] = family; continue }
        if (offline) continue

        for (const base of SOURCES.fontBases) {
            try {
                await cachedDownload(base + file, dest, timeout)
                if (registerFont(dest, family)) { registered.add(family); families[weight] = family; break }
            } catch {}
            await fs.unlink(dest).catch(() => {})
        }
    }

    if (!families.regular && !registered.has(FALLBACK_FAMILY)) {
        const dest = join(cacheDir, 'fonts', 'Inter-Regular.woff2')
        try {
            if (!existsSync(dest) && !offline) await cachedDownload(SOURCES.fontFallback, dest, timeout)
            if (existsSync(dest) && registerFont(dest, FALLBACK_FAMILY)) registered.add(FALLBACK_FAMILY)
        } catch (e) { logger?.(`font fallback gagal: ${e.message}`) }
    }

    families.fallback = registered.has(FALLBACK_FAMILY) ? FALLBACK_FAMILY : null
    if (!families.semibold) families.semibold = null
    if (!families.bold) families.bold = null
    return families
}

function ensureFonts(opts) {
    const key = JSON.stringify([opts.cacheDir, Object.entries(opts.fonts || {}).map(([k, v]) => [k, hashKey(v)])])
    if (!fontJobs.has(key)) {
        fontJobs.set(key, loadFonts(opts).catch(e => { fontJobs.delete(key); throw e }))
    }
    return fontJobs.get(key)
}

async function loadEmojiMap(opts) {
    const { cacheDir, emoji, offline, timeout, logger } = opts
    if (emoji === false) return {}
    if (emoji && typeof emoji === 'object' && !Buffer.isBuffer(emoji)) return emoji
    try {
        let buf
        if (Buffer.isBuffer(emoji)) buf = emoji
        else if (typeof emoji === 'string' && !isUrl(emoji)) buf = await fs.readFile(isAbsolute(emoji) ? emoji : join(process.cwd(), emoji))
        else {
            const url = emoji || SOURCES.emoji
            const dest = join(cacheDir, 'emoji', url === SOURCES.emoji ? 'emoji-apple.json' : `emoji-${hashKey(url)}.json`)
            if (!existsSync(dest) && offline) return {}
            buf = await fs.readFile(await cachedDownload(url, dest, Math.max(timeout, 120000)))
        }
        return JSON.parse(buf.toString('utf-8'))
    } catch (e) {
        logger?.(`emoji gagal dimuat, pakai emoji sistem: ${e.message}`)
        return {}
    }
}

function ensureEmoji(opts) {
    const key = typeof opts.emoji === 'object' && opts.emoji ? opts.emoji : `${opts.cacheDir}|${opts.emoji ?? 'default'}`
    if (!emojiJobs.has(key)) emojiJobs.set(key, loadEmojiMap(opts))
    return emojiJobs.get(key)
}

const toCodepoints = e => [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-')

const androidSources = (stripped, full) => {
    const out = []
    for (const codes of [stripped, full]) {
        const u = codes.join('_')
        const d = codes.join('-')
        out.push(
            `https://fonts.gstatic.com/s/e/notoemoji/latest/${u}/512.png`,
            `https://raw.githubusercontent.com/googlefonts/noto-emoji/main/png/512/emoji_u${u}.png`,
            `https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@main/png/512/emoji_u${u}.png`,
            `https://cdn.jsdelivr.net/npm/emoji-datasource-google@15.1.2/img/google/64/${d}.png`
        )
    }
    return [...new Set(out)]
}

async function getAndroidEmojiImage(emoji, o) {
    const missedAt = androidMissing.get(emoji)
    if (missedAt && Date.now() - missedAt < 10 * 60 * 1000) return null

    const full = [...emoji].map(c => c.codePointAt(0).toString(16))
    const stripped = full.filter(c => c !== 'fe0f')
    const dir = typeof o.android === 'string'
        ? (isAbsolute(o.android) ? o.android : join(process.cwd(), o.android))
        : join(o.cacheDir || defaultCacheDir(), 'emoji-android')
    const local = join(dir, `${stripped.join('-')}.png`)

    try {
        if (existsSync(local)) return await loadImage(await fs.readFile(local))
    } catch {}
    if (o.offline || typeof o.android === 'string') return null

    let lastError = ''
    for (const url of androidSources(stripped, full)) {
        try {
            const res = await fetch(url, { signal: AbortSignal.timeout(Math.min(o.timeout || 8000, 8000)) })
            if (!res.ok) { lastError = String(res.status); continue }
            const buf = Buffer.from(await res.arrayBuffer())
            if (buf.length < 100) continue
            const img = await loadImage(buf)
            await fs.mkdir(dir, { recursive: true }).then(() => fs.writeFile(local, buf)).catch(() => {})
            return img
        } catch (e) {
            lastError = (e && e.cause && e.cause.code) || (e && e.message) || String(e)
        }
    }
    if (o.logger) o.logger(`emoji android gagal: ${emoji} ${stripped.join('-')} ${lastError}`)
    androidMissing.set(emoji, Date.now())
    return null
}

async function getEmojiImage(map, emoji, o = {}) {
    let store = emojiImages.get(map)
    if (!store) { store = new Map(); emojiImages.set(map, store) }
    if (store.has(emoji)) return store.get(emoji)
    const base = toCodepoints(emoji)
    const noFe = base.replace(/-fe0f/gi, '')
    const key = [base, noFe, `${noFe}-fe0f`, base.toUpperCase(), noFe.toUpperCase(), `${noFe.toUpperCase()}-FE0F`].find(k => map[k])
    let img = null
    if (key) {
        try { img = await loadImage(Buffer.from(map[key], 'base64')) } catch { img = null }
    }
    if (!img && o.android !== false) img = await getAndroidEmojiImage(emoji, o)
    if (img || o.android === false) store.set(emoji, img)
    return img
}

async function loadInputImage(src, timeout) {
    if (!src) return null
    if (isUrl(src)) return loadImage(await fetchBuffer(src, timeout))
    return loadImage(src)
}

function hashKey(v) {
    const s = Buffer.isBuffer(v) ? v.subarray(0, 4096).toString('base64') + v.length : String(v)
    let h = 2166136261
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
    return (h >>> 0).toString(36)
}

async function clearCache(cacheDir = defaultCacheDir()) {
    await fs.rm(cacheDir, { recursive: true, force: true })
    fontJobs.clear()
    emojiJobs.clear()
    emojiImages = new WeakMap()
    androidMissing.clear()
}

module.exports = {
    defaultCacheDir, ensureFonts, ensureEmoji, getEmojiImage, loadInputImage, fetchBuffer, clearCache,
}
