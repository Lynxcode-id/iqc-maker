'use strict'

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v) && !Buffer.isBuffer(v)

function deepMerge(target, ...sources) {
    const out = isObject(target) ? { ...target } : {}
    for (const src of sources) {
        if (!isObject(src)) continue
        for (const [k, v] of Object.entries(src)) {
            if (v === undefined) continue
            out[k] = isObject(v) && isObject(out[k]) ? deepMerge(out[k], v) : Array.isArray(v) ? [...v] : v
        }
    }
    return out
}

function parseColor(input) {
    const s = String(input).trim().toLowerCase()
    if (s.startsWith('#')) {
        let h = s.slice(1)
        if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('')
        const n = parseInt(h.slice(0, 6), 16)
        const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a }
    }
    const m = s.match(/^rgba?\(([^)]+)\)$/)
    if (m) {
        const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
        return { r, g, b, a }
    }
    throw new TypeError(`[iqc-maker] Warna tidak valid: ${input}`)
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const hex2 = v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')

function toHex({ r, g, b }) {
    return `#${hex2(r)}${hex2(g)}${hex2(b)}`
}

function alpha(color, a) {
    const c = parseColor(color)
    return `rgba(${c.r},${c.g},${c.b},${+(clamp(a, 0, 1) * c.a).toFixed(3)})`
}

function mix(a, b, t) {
    const x = parseColor(a), y = parseColor(b)
    return toHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t })
}

const lighten = (c, t) => mix(c, '#ffffff', t)
const darken = (c, t) => mix(c, '#000000', t)

function luminance(color) {
    const { r, g, b } = parseColor(color)
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

function hashString(v) {
    let h = 2166136261
    const s = String(v)
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
    return h >>> 0
}

module.exports = { hashString, isObject, deepMerge, parseColor, toHex, alpha, mix, lighten, darken, luminance, clamp }
