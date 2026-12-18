'use strict'

const { createCanvas } = require('@napi-rs/canvas')
const { LAYOUT } = require('./constants')
const { drawIcon } = require('./icons')
const { getEmojiImage, loadInputImage } = require('./assets')
const { alpha, hashString } = require('./utils')
const { GlobalFonts } = require('@napi-rs/canvas')

const SYSTEM_FALLBACK = '-apple-system, "Helvetica Neue", Helvetica, Arial, "Noto Sans", sans-serif'
const FAKE_WEIGHT = { regular: 0, semibold: 0.034, bold: 0.05 }
const SEGMENTER = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const EMOJI_TEST = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|⃣/u
const bgCache = new Map()
const NAME_COLORS = ['#e8a33d', '#3dbb7a', '#4aa8e8', '#d96ba0', '#9b7be8', '#e8714a', '#2bb8b0', '#c9b23a']
let emojiFontName
const findEmojiFont = () => {
    if (emojiFontName !== undefined) return emojiFontName
    try {
        const f = (GlobalFonts.families || []).find(x => /emoji/i.test(x.family))
        emojiFontName = f ? f.family : null
    } catch { emojiFontName = null }
    return emojiFontName
}

class Painter {
    constructor(ctx, { families, emojiMap, theme, emojiOpts }) {
        this.emojiOpts = emojiOpts || {}
        this.ctx = ctx
        this.families = families
        this.emojiMap = emojiMap
        this.theme = theme
    }

    font(size, weight = 'regular') {
        const f = this.families
        const fam = f[weight] || f.regular || f.fallback
        const list = [fam, f.regular, f.fallback].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map(n => `"${n}"`)
        return `${size}px ${list.concat(SYSTEM_FALLBACK).join(', ')}`
    }

    text(str, x, y, size, weight = 'regular') {
        const ctx = this.ctx
        ctx.font = this.font(size, weight)
        ctx.fillText(str, x, y)
        const w = this.families[weight] ? 0 : FAKE_WEIGHT[weight]
        if (w) {
            ctx.save()
            ctx.strokeStyle = ctx.fillStyle
            ctx.lineWidth = size * w
            ctx.lineJoin = 'round'
            ctx.strokeText(str, x, y)
            ctx.restore()
        }
    }

    runs(str) {
        const out = []
        for (const { segment } of SEGMENTER.segment(str)) {
            const e = EMOJI_TEST.test(segment)
            const last = out[out.length - 1]
            if (!e && last && !last.e) last.t += segment
            else out.push({ t: segment, e })
        }
        return out
    }

    measure(str, size, weight = 'regular') {
        this.ctx.font = this.font(size, weight)
        let w = 0
        for (const r of this.runs(str)) w += r.e ? size * 1.05 : this.ctx.measureText(r.t).width
        return w
    }

    async emoji(ch, cx, cy, size) {
        const img = await getEmojiImage(this.emojiMap, ch, this.emojiOpts)
        const ctx = this.ctx
        if (img) return ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size)
        const fam = findEmojiFont()
        if (!fam) return
        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = `${size * 0.85}px "${fam}"`
        ctx.fillText(ch, cx, cy)
        ctx.restore()
    }

    async richText(str, x, cy, size, weight = 'regular') {
        const ctx = this.ctx
        ctx.textAlign = 'left'
        ctx.textBaseline = 'alphabetic'
        const base = cy + size * LAYOUT.bubble.base
        let cx = x
        for (const r of this.runs(str)) {
            if (r.e) {
                const s = size * 1.05
                await this.emoji(r.t, cx + s / 2, cy, s)
                cx += s
            } else {
                this.text(r.t, cx, base, size, weight)
                cx += ctx.measureText(r.t).width
            }
        }
    }

    wrap(str, maxW, size, weight = 'regular') {
        const lines = []
        for (const para of String(str).split('\n')) {
            let cur = ''
            for (const word of para.split(' ')) {
                const test = cur ? `${cur} ${word}` : word
                if (!cur || this.measure(test, size, weight) <= maxW) { cur = test; continue }
                lines.push(cur)
                cur = word
            }
            lines.push(cur)
        }
        const out = []
        for (const l of lines) {
            if (this.measure(l, size, weight) <= maxW) { out.push(l); continue }
            let chunk = ''
            for (const { segment } of SEGMENTER.segment(l)) {
                if (chunk && this.measure(chunk + segment, size, weight) > maxW) { out.push(chunk); chunk = '' }
                chunk += segment
            }
            out.push(chunk)
        }
        return out
    }

    fit(str, maxW, size, weight = 'regular') {
        if (this.measure(str, size, weight) <= maxW) return str
        let out = ''
        for (const { segment } of SEGMENTER.segment(str)) {
            if (this.measure(`${out}${segment}…`, size, weight) > maxW) break
            out += segment
        }
        return `${out.trimEnd()}…`
    }

    clamp(lines, max, maxW, size, weight = 'regular') {
        if (lines.length <= max) return lines
        const out = lines.slice(0, max)
        out[max - 1] = this.fit(`${out[max - 1].trimEnd()}…`, maxW, size, weight)
        return out
    }
}

function rrPath(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2))
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
}

function rrPathCorners(ctx, x, y, w, h, c) {
    const [tl, tr, br, bl] = c.map(v => Math.max(0, Math.min(v, w / 2, h / 2)))
    ctx.moveTo(x + tl, y)
    ctx.lineTo(x + w - tr, y)
    ctx.arcTo(x + w, y, x + w, y + tr, tr)
    ctx.lineTo(x + w, y + h - br)
    ctx.arcTo(x + w, y + h, x + w - br, y + h, br)
    ctx.lineTo(x + bl, y + h)
    ctx.arcTo(x, y + h, x, y + h - bl, bl)
    ctx.lineTo(x, y + tl)
    ctx.arcTo(x, y, x + tl, y, tl)
    ctx.closePath()
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    rrPath(ctx, x, y, w, h, r)
}

function blurBlob(ctx, b, color) {
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = b.blur
    ctx.shadowOffsetX = 5000
    ctx.fillStyle = color
    roundRect(ctx, b.x - 5000, b.y, b.w, b.h, b.r)
    ctx.fill()
    ctx.restore()
}

async function makeBackground(theme, timeout) {
    const bg = theme.background || {}
    const { W, H } = LAYOUT
    const key = bg.image ? null : JSON.stringify(bg)
    if (key && bgCache.has(key)) return bgCache.get(key)

    const c = createCanvas(W, H)
    const g = c.getContext('2d')

    if (bg.solid) {
        g.fillStyle = bg.solid
        g.fillRect(0, 0, W, H)
    } else {
        const stops = bg.gradient && bg.gradient.length ? bg.gradient : ['#ffffff']
        const lg = g.createLinearGradient(0, 0, 0, H)
        stops.forEach((s, i) => lg.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), s))
        g.fillStyle = lg
        g.fillRect(0, 0, W, H)
        ;(bg.blobs || []).slice(0, LAYOUT.blobs.length).forEach((color, i) => color && blurBlob(g, LAYOUT.blobs[i], color))
    }

    if (bg.chat && !bg.image) drawFakeChat(g, bg.chat)

    if (bg.image) {
        const img = await loadInputImage(bg.image, timeout)
        const s = Math.max(W / img.width, H / img.height)
        const dw = img.width * s, dh = img.height * s
        g.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh)
        if (bg.dim) {
            g.fillStyle = typeof bg.dim === 'string' ? bg.dim : `rgba(0,0,0,${bg.dim})`
            g.fillRect(0, 0, W, H)
        }
    }

    if (key) {
        if (bgCache.size > 64) bgCache.delete(bgCache.keys().next().value)
        bgCache.set(key, c)
    }
    return c
}

function drawFakeChat(g, chat) {
    const { W, H } = LAYOUT
    const shapes = [
        [chat.header, 0, 0, W, 132, 0],
        [chat.avatar, 98, 58, 46, 46, 23],
        [chat.avatar, 158, 70, 120, 18, 9],
        [chat.accent, 476, 66, 34, 22, 11],
        [chat.accent, 532, 66, 34, 22, 11],
        ...LAYOUT.native.chat.map(([type, x, y, w, h]) => [chat[type], x, y, w, h, 20]),
        [chat.header, 0, H - 92, W, 92, 0],
        [chat.avatar, 70, H - 70, 400, 40, 20],
    ]
    g.save()
    g.filter = `blur(${chat.blur == null ? 16 : chat.blur}px)`
    for (const [color, x, y, w, h, r] of shapes) {
        if (!color) continue
        g.fillStyle = color
        roundRect(g, x, y, w, h, r)
        g.fill()
    }
    g.restore()
    if (chat.overlay) {
        g.fillStyle = chat.overlay
        g.fillRect(0, 0, W, H)
    }
}

function drawWifiClassic(ctx, cx, cy, color) {
    const a0 = Math.PI * 1.25, a1 = Math.PI * 1.75
    ctx.save()
    ctx.fillStyle = color
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, 4.6, a0, a1)
    ctx.closePath()
    ctx.fill()
    ctx.lineWidth = 2.6
    ctx.lineCap = 'butt'
    for (const r of [8.4, 12.8]) {
        ctx.beginPath()
        ctx.arc(cx, cy, r, a0 + 0.04, a1 - 0.04)
        ctx.stroke()
    }
    ctx.restore()
}

function drawStatusBarClassic(P, opt) {
    const { ctx, theme: t } = P
    const sb = t.statusBar
    const cy = 31
    const bars = Math.max(0, Math.min(4, Math.round(Number(opt.signal) || 0)))
    const lvl = Math.max(0, Math.min(100, Math.round(Number(opt.battery) || 0)))
    const net = String(opt.network || '')
    const isWifi = net.toLowerCase() === 'wifi'

    ctx.save()
    ;[5, 7.5, 10, 12.5].forEach((h, i) => {
        ctx.fillStyle = i < bars ? sb.text : sb.inactive
        roundRect(ctx, 18 + i * 6.2, cy + 6 - h, 4.4, h, 1.2)
        ctx.fill()
    })

    ctx.fillStyle = sb.text
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    const carrier = [opt.carrier, isWifi ? '' : net].filter(Boolean).join(' ')
    if (carrier) P.text(carrier.toUpperCase(), 50, cy + 1, 15.5, 'bold')

    ctx.textAlign = 'center'
    P.text(String(opt.time), LAYOUT.W / 2, cy, 18.5, 'bold')

    const bx = 541, bw = 31, bh = 15, by = cy - bh / 2
    const c = sb.battery
    ctx.strokeStyle = c.border
    ctx.lineWidth = 1.3
    roundRect(ctx, bx, by, bw, bh, 4)
    ctx.stroke()
    const fw = (bw - 4) * lvl / 100
    if (fw > 0.5) {
        ctx.fillStyle = opt.charging ? c.charging : lvl <= 20 ? c.low : c.fill
        roundRect(ctx, bx + 2, by + 2, fw, bh - 4, 2.4)
        ctx.fill()
    }
    ctx.fillStyle = c.cap
    roundRect(ctx, bx + bw + 1.5, cy - 3, 2, 6, 1)
    ctx.fill()

    let right = bx - 8
    if (opt.batteryPercent !== false) {
        ctx.fillStyle = sb.text
        ctx.textAlign = 'right'
        const pct = `${lvl}%`
        P.text(pct, right, cy + 1, 15.5, 'bold')
        ctx.font = P.font(15.5, 'bold')
        right -= ctx.measureText(pct).width + 10
    }
    if (isWifi || opt.wifi) drawWifiClassic(ctx, right - 9, cy + 6, sb.text)
    ctx.restore()
}

function drawWifi(ctx, cx, cy, color) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = 2.6
    ctx.lineCap = 'round'
    for (const r of [6, 11, 16]) {
        ctx.beginPath()
        ctx.arc(cx, cy, r, Math.PI * 1.25, Math.PI * 1.75)
        ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
}

function drawBattery(ctx, opt, t) {
    const c = t.statusBar.battery
    const lvl = Math.max(0, Math.min(100, Number(opt.battery) || 0))
    const x = 497.4, y = 31, w = 37, h = 17
    ctx.save()
    ctx.fillStyle = c.body
    roundRect(ctx, x, y, w, h, 5.5)
    ctx.fill()
    ctx.strokeStyle = c.border
    ctx.lineWidth = 1.5
    roundRect(ctx, x, y, w, h, 5.5)
    ctx.stroke()
    const fw = 32.6 * lvl / 100
    if (fw > 0.5) {
        ctx.fillStyle = opt.charging ? c.charging : lvl <= 20 ? c.low : c.fill
        roundRect(ctx, 499.6, 33.2, fw, 13.1, Math.min(4.6, fw / 2))
        ctx.fill()
    }
    ctx.fillStyle = c.cap
    roundRect(ctx, 536.6, 36.5, 2, 6, 1)
    ctx.fill()
    if (opt.charging) {
        ctx.translate(x + w / 2, y + h / 2)
        ctx.beginPath()
        ;[[1.6, -6.5], [-4, 1], [-0.6, 1], [-1.6, 6.5], [4, -1], [0.6, -1]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
        ctx.closePath()
        ctx.fillStyle = c.bolt
        ctx.fill()
        ctx.strokeStyle = c.boltStroke
        ctx.lineWidth = 1
        ctx.lineJoin = 'round'
        ctx.stroke()
    }
    ctx.restore()
}

function drawStatusBar(P, opt) {
    const { ctx, theme: t } = P
    if ((opt.statusBarStyle || t.statusBar.style) === 'classic') return drawStatusBarClassic(P, opt)
    const s = LAYOUT.status
    const bars = Math.max(0, Math.min(4, Math.round(Number(opt.signal) || 0)))
    ctx.save()
    ctx.fillStyle = t.statusBar.text
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    P.text(String(opt.time), s.x, s.y, 24, 'semibold')
    ;[[419.6, 6.6], [427.9, 9.8], [436.2, 14], [444.5, 18]].forEach(([bx, bh], i) => {
        ctx.fillStyle = i < bars ? t.statusBar.text : t.statusBar.inactive
        roundRect(ctx, bx, 48.4 - bh, 4.8, bh, 1.3)
        ctx.fill()
    })
    ctx.fillStyle = t.statusBar.text
    const net = String(opt.network || '')
    if (net.toLowerCase() === 'wifi') drawWifi(ctx, 472, 48, t.statusBar.text)
    else if (net) {
        ctx.textBaseline = 'alphabetic'
        P.text(net, 458.3, 47.6, net.length > 2 ? 17 : 19, 'semibold')
    }
    ctx.restore()
    drawBattery(ctx, opt, t)
}

async function drawEmojiBar(P, opt) {
    const { ctx, theme: t } = P
    const p = LAYOUT.pill
    ctx.save()
    ctx.shadowColor = t.pill.shadow
    ctx.shadowBlur = 16
    ctx.shadowOffsetY = 4
    ctx.fillStyle = t.pill.underlay || t.pill.bg
    roundRect(ctx, p.x, p.y + (t.pill.underlay ? 2.5 : 0), p.w, p.h, p.r)
    ctx.fill()
    ctx.restore()

    ctx.save()
    ctx.fillStyle = t.pill.bg
    roundRect(ctx, p.x, p.y, p.w, p.h, p.r)
    ctx.fill()
    if (t.pill.border) {
        ctx.strokeStyle = t.pill.border
        ctx.lineWidth = 1
        roundRect(ctx, p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1, p.r)
        ctx.stroke()
    }
    ctx.restore()

    const native = opt.resolvedStyle === 'native'
    const list = (opt.reactions || []).slice(0, p.xs.length)
    for (let i = 0; i < list.length; i++) {
        if (native) await P.emoji(list[i], 53 + i * 55.5, p.cy, 40)
        else await P.emoji(list[i], p.xs[i], p.cy, p.size)
    }

    const { cx, cy, r } = p.plus
    ctx.save()
    roundRect(ctx, p.x, p.y, p.w, p.h, p.r)
    ctx.clip()
    const hg = ctx.createRadialGradient(cx, cy, r - 2, cx, cy, r + 20)
    hg.addColorStop(0, alpha(t.pill.bg, 0.95))
    hg.addColorStop(0.5, alpha(t.pill.bg, 0.7))
    hg.addColorStop(1, alpha(t.pill.bg, 0))
    ctx.fillStyle = hg
    ctx.beginPath()
    ctx.arc(cx, cy, r + 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    ctx.save()
    ctx.fillStyle = t.pill.plusBg
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = t.pill.plusIcon
    ctx.lineWidth = 3.4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx - 11, cy)
    ctx.lineTo(cx + 11, cy)
    ctx.moveTo(cx, cy - 11)
    ctx.lineTo(cx, cy + 11)
    ctx.stroke()
    ctx.restore()
}

function layoutBubble(P, img, opt) {
    const b = LAYOUT.bubble, R = b.reply
    const out = opt.side === 'right'
    const mode = opt.bubbleMode
    const showAvatar = mode === 3 && !out
    const nameText = mode === 3 && !out ? String(opt.name || '').trim() : ''
    const tickSpace = out && opt.ticks ? b.tickW + b.tickGap : 0
    const ts = String(opt.bubbleTime || opt.time)
    const text = String(opt.text || '').trim()
    P.ctx.font = P.font(b.tsSize)
    const tsW = P.ctx.measureText(ts).width + tickSpace
    const lw = l => P.measure(l, b.fontSize)
    const side = showAvatar ? b.avatar.size + b.avatar.gap : 0
    const iw = img ? Math.min(Math.max(img.width, b.imgMinW), b.imgMaxW) : 0
    const maxW = img ? iw + 8 : b.maxW - side
    const inner = maxW - b.padL - b.padR

    const reply = !img && opt.reply && (opt.reply.name || opt.reply.text)
        ? { name: String(opt.reply.name || '').trim(), text: String(opt.reply.text || '').replace(/\s+/g, ' ').trim() }
        : null

    const nameShown = nameText ? P.fit(nameText, inner, b.nameSize, 'semibold') : ''
    const nameW = nameShown ? P.measure(nameShown, b.nameSize, 'semibold') : 0
    const nameH = nameShown && !img ? b.nameH : 0

    let repW = 0
    if (reply) {
        const pad = R.m * 2 + R.padL + R.padR
        const nW = reply.name ? P.measure(reply.name, R.nameSize, 'semibold') : 0
        const tW = reply.text ? P.measure(reply.text, R.textSize) : 0
        repW = Math.min(Math.max(nW, tW), maxW - pad) + pad
    }

    const reserve = img
        ? b.imgMinH + 8
        : nameH + (reply ? R.m + R.padT + (reply.name ? R.nameH : 0) + R.maxLines * R.lineH + R.padB + R.gap : 0)
    const maxLines = Math.max(1, Math.floor((b.maxH - reserve - b.padT - b.padB - b.tsRow) / b.lineH))
    const lines = text ? P.clamp(P.wrap(text, inner, b.fontSize), maxLines, inner, b.fontSize) : []

    const textW = lines.length ? Math.max(...lines.map(lw)) : 0
    const lastW = lines.length ? lw(lines[lines.length - 1]) : 0
    const need = lastW + b.tsGap + tsW <= inner ? Math.max(textW, lastW + b.tsGap + tsW) : Math.max(textW, tsW)
    const w = img ? maxW : Math.min(maxW, Math.max(Math.ceil(Math.max(need, nameW)) + b.padL + b.padR, Math.ceil(repW), b.minW))
    const inline = lines.length > 0 && lastW + b.tsGap + tsW <= w - b.padL - b.padR

    let rep = null
    if (reply) {
        const ri = w - R.m * 2 - R.padL - R.padR
        const name = reply.name ? P.fit(reply.name, ri, R.nameSize, 'semibold') : ''
        const rl = reply.text ? P.clamp(P.wrap(reply.text, ri, R.textSize), R.maxLines, ri, R.textSize) : []
        rep = { name, lines: rl, color: opt.reply.color, h: R.padT + (name ? R.nameH : 0) + rl.length * R.lineH + R.padB }
    }

    const textH = lines.length
        ? b.padT + lines.length * b.lineH + (inline ? 0 : b.tsRow) + b.padB
        : img ? 0 : b.padT + b.tsRow + b.padB

    let ih = 0, head = 0, repTop = R.m
    if (img) {
        ih = Math.max(60, Math.min(Math.round(iw * img.height / img.width), b.maxH - textH - 8))
        head = 4 + ih
    } else if (rep) {
        repTop = nameH ? b.padT + nameH - 2 : R.m
        head = repTop + rep.h + R.gap
    } else head = nameH

    const x = out ? LAYOUT.W - LAYOUT.margin - w : LAYOUT.margin + side
    return { img, iw, ih, lines, w, h: head + (textH || 4), head, rep, repTop, ts, tsW, inline, out, mode, showAvatar, nameShown, nameH, tickSpace, x }
}

function drawTicks(ctx, right, base, level, color) {
    const w = 10.8, h = 8, gap = 5.6
    const total = level === 'sent' ? w : w + gap
    const x0 = right - total
    const y0 = base - h - 1.5
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = 1.8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const check = ox => {
        ctx.beginPath()
        ctx.moveTo(ox + 0.8, y0 + 4.4)
        ctx.lineTo(ox + 3.8, y0 + h - 0.6)
        ctx.lineTo(ox + w - 0.8, y0 + 0.8)
        ctx.stroke()
    }
    if (level === 'sent') check(x0)
    else { check(x0); check(x0 + gap) }
    ctx.restore()
}

function drawStamp(P, L, right, base, color, tickColor) {
    const { ctx, theme: t } = P
    const b = LAYOUT.bubble
    ctx.save()
    ctx.fillStyle = color
    ctx.textAlign = 'right'
    ctx.textBaseline = 'alphabetic'
    P.text(L.ts, right - L.tickSpace, base, b.tsSize)
    ctx.restore()
    if (L.tickSpace) {
        const level = P.ticks
        const col = level === 'read' ? (t.bubble.tickRead || '#53bdeb') : (tickColor || t.bubble.tick || color)
        drawTicks(ctx, right, base, level === 'sent' ? 'sent' : 'double', col)
    }
}

function drawAvatar(P, L, by) {
    const { ctx } = P
    const a = LAYOUT.bubble.avatar
    const s = a.size
    const x = LAYOUT.margin, y = by + L.h - s
    ctx.save()
    ctx.beginPath()
    ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2)
    ctx.clip()
    if (P.avatarImg) {
        const im = P.avatarImg
        const sc = Math.max(s / im.width, s / im.height)
        const sw = s / sc, sh = s / sc
        ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, s, s)
    } else if (P.avatarName) {
        ctx.fillStyle = P.avatarColor
        ctx.fillRect(x, y, s, s)
        ctx.fillStyle = '#ffffff'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const initial = [...P.avatarName][0].toUpperCase()
        P.text(initial, x + s / 2, y + s / 2 + 1, s * 0.5, 'semibold')
    } else {
        ctx.fillStyle = '#8a9aa4'
        ctx.fillRect(x, y, s, s)
        ctx.fillStyle = '#d6dde1'
        ctx.beginPath()
        ctx.arc(x + s / 2, y + s * 0.38, s * 0.19, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.ellipse(x + s / 2, y + s * 0.95, s * 0.34, s * 0.34, 0, Math.PI, Math.PI * 2)
        ctx.fill()
    }
    ctx.restore()
}

async function drawBubble(P, L, by) {
    const { ctx, theme: t } = P
    const b = LAYOUT.bubble, R = b.reply
    const out = L.out
    const bx = L.x
    const bg = (out && t.bubble.outBg) || t.bubble.bg
    const textColor = (out && t.bubble.outText) || t.bubble.text
    const timeColor = (out && t.bubble.outTime) || t.bubble.time
    const rep = t.reply
    const pointed = L.mode !== 1

    const shape = () => {
        if (pointed) {
            const r = b.r, sh = 0
            rrPathCorners(ctx, bx, by, L.w, L.h, out ? [r, r, sh, r] : [r, r, r, sh])
        } else rrPath(ctx, bx, by, L.w, L.h, b.r)
    }

    ctx.save()
    ctx.shadowColor = t.bubble.shadow
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 2
    ctx.fillStyle = bg
    ctx.beginPath()
    shape()
    ctx.fill()
    ctx.restore()

    const mx = v => (out ? bx + L.w - (v - bx) : v)
    if (pointed) {
        const yb = by + L.h
        ctx.save()
        ctx.fillStyle = bg
        ctx.beginPath()
        ctx.moveTo(mx(bx + 2), yb - 26)
        ctx.bezierCurveTo(mx(bx + 1), yb - 11, mx(bx - 4), yb - 2, mx(bx - 12), yb)
        ctx.lineTo(mx(bx + 14), yb)
        ctx.lineTo(mx(bx + 14), yb - 26)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
    } else if (t.bubble.tail !== false) {
        ctx.save()
        ctx.fillStyle = bg
        ctx.beginPath()
        ctx.moveTo(mx(bx + 12), by + L.h - 20)
        ctx.quadraticCurveTo(mx(bx - 2), by + L.h - 4, mx(bx - 8), by + L.h)
        ctx.quadraticCurveTo(mx(bx + 6), by + L.h, mx(bx + 22), by + L.h - 2)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
    }

    if (L.showAvatar) drawAvatar(P, L, by)

    if (L.img) {
        const { img, iw, ih } = L
        const sc = Math.max(iw / img.width, ih / img.height)
        const sw = iw / sc, sh = ih / sc
        ctx.save()
        roundRect(ctx, bx + 4, by + 4, iw, ih, 16)
        ctx.clip()
        ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, bx + 4, by + 4, iw, ih)
        ctx.restore()
        if (!L.lines.length) {
            const pw = L.tsW + 18, ph = 24
            const px = bx + 4 + iw - 8 - pw, py = by + 4 + ih - 8 - ph
            ctx.save()
            ctx.fillStyle = t.bubble.mediaTimeBg
            roundRect(ctx, px, py, pw, ph, 12)
            ctx.fill()
            ctx.restore()
            drawStamp(P, L, px + pw - 9, py + ph / 2 + b.tsSize * 0.35 + 1, t.bubble.mediaTimeText, t.bubble.mediaTimeText)
            return
        }
    }

    if (L.nameShown && L.nameH) {
        ctx.save()
        ctx.fillStyle = P.nameColor
        await P.richText(L.nameShown, bx + b.padL, by + b.padT + b.nameH / 2, b.nameSize, 'semibold')
        ctx.restore()
    }

    if (L.rep) {
        const rx = bx + R.m, ry = by + L.repTop, rw = L.w - R.m * 2
        const bar = L.rep.color || (out && rep.outBar) || rep.bar
        ctx.save()
        roundRect(ctx, rx, ry, rw, L.rep.h, R.r)
        ctx.clip()
        ctx.fillStyle = (out && rep.outBg) || rep.bg
        ctx.fillRect(rx, ry, rw, L.rep.h)
        ctx.fillStyle = bar
        ctx.fillRect(rx, ry, R.barW, L.rep.h)
        let cy = ry + R.padT
        if (L.rep.name) {
            ctx.fillStyle = L.rep.color || (out && rep.outName) || rep.name
            await P.richText(L.rep.name, rx + R.padL, cy + R.nameH / 2, R.nameSize, 'semibold')
            cy += R.nameH
        }
        ctx.fillStyle = (out && rep.outText) || rep.text
        for (const l of L.rep.lines) {
            await P.richText(l, rx + R.padL, cy + R.lineH / 2, R.textSize)
            cy += R.lineH
        }
        ctx.restore()
    }

    const top = by + L.head + b.padT
    let lastBase = top
    ctx.save()
    ctx.fillStyle = textColor
    for (let i = 0; i < L.lines.length; i++) {
        const cy = top + b.lineH / 2 + i * b.lineH
        await P.richText(L.lines[i], bx + b.padL, cy, b.fontSize)
        lastBase = cy + b.fontSize * b.base
    }
    ctx.restore()

    const tsBase = L.inline ? lastBase + b.tsLift : top + L.lines.length * b.lineH + b.tsRow
    drawStamp(P, L, bx + L.w - b.padR, tsBase, timeColor)
}

function drawGlassPanel(P, bg) {
    const { ctx, theme: t } = P
    const m = LAYOUT.menu, c = t.menu
    const rr = () => roundRect(ctx, m.x, m.y, m.w, m.h, m.r)
    const dx = P.dx || 0

    ctx.save()
    ctx.beginPath()
    ctx.rect(-LAYOUT.W, 0, LAYOUT.W * 3, LAYOUT.H)
    rrPath(ctx, m.x, m.y, m.w, m.h, m.r)
    ctx.clip('evenodd')
    ctx.shadowColor = c.shadow
    ctx.shadowBlur = 26
    ctx.shadowOffsetY = 6
    ctx.fillStyle = '#fff'
    rr()
    ctx.fill()
    ctx.restore()

    ctx.save()
    rr()
    ctx.clip()
    ctx.drawImage(bg, -dx, 0)
    ctx.fillStyle = c.overlay
    ctx.fillRect(m.x, m.y, m.w, m.h)
    const tint = ctx.createLinearGradient(0, m.y, 0, m.y + m.h)
    tint.addColorStop(0, c.tintTop)
    tint.addColorStop(1, c.tintBottom)
    ctx.fillStyle = tint
    ctx.fillRect(m.x, m.y, m.w, m.h)
    const sheen = ctx.createLinearGradient(0, m.y, 0, m.y + m.h)
    sheen.addColorStop(0, c.sheen)
    sheen.addColorStop(1, alpha(c.sheen, 0))
    ctx.fillStyle = sheen
    ctx.fillRect(m.x, m.y, m.w, m.h)
    ctx.save()
    ctx.translate(m.x + 18, m.y + 199)
    ctx.scale(360, 220)
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    glow.addColorStop(0, c.glow)
    glow.addColorStop(1, alpha(c.glow, 0))
    ctx.fillStyle = glow
    ctx.fillRect(-2, -2, 4, 4)
    ctx.restore()
    const spec = ctx.createLinearGradient(0, m.y, 0, m.y + 40)
    spec.addColorStop(0, c.spec)
    spec.addColorStop(1, alpha(c.spec, 0))
    ctx.fillStyle = spec
    ctx.fillRect(m.x, m.y, m.w, 40)
    ctx.restore()

    ctx.save()
    const rim = ctx.createLinearGradient(0, m.y, 0, m.y + m.h)
    rim.addColorStop(0, c.rimTop)
    rim.addColorStop(1, c.rimBottom)
    ctx.strokeStyle = rim
    ctx.lineWidth = 1.2
    roundRect(ctx, m.x + 0.6, m.y + 0.6, m.w - 1.2, m.h - 1.2, m.r)
    ctx.stroke()
    ctx.restore()
}

function drawMenu(P, bg, labels) {
    const { ctx, theme: t } = P
    const m = LAYOUT.menu
    drawGlassPanel(P, bg)
    for (const row of m.rows) {
        if (row.divider) {
            ctx.save()
            ctx.strokeStyle = t.menu.divider
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(row.x1, row.divider)
            ctx.lineTo(row.x2, row.divider)
            ctx.stroke()
            ctx.restore()
            continue
        }
        const textColor = row.danger ? t.menu.danger : t.menu.text
        const iconColor = row.danger ? t.menu.danger : t.menu.icon
        drawIcon(ctx, row.icon, m.iconCx, row.y, iconColor)
        ctx.save()
        ctx.fillStyle = textColor
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        const label = P.fit(String(labels[row.key] ?? ''), m.w - (m.labelX - m.x) - 24, m.fontSize, 'semibold')
        P.text(label, m.labelX, row.y, m.fontSize, 'semibold')
        ctx.restore()
    }
}

function drawNativeCard(P, bg, x, y, w, h, r) {
    const { ctx, theme: t } = P
    const c = t.menu
    ctx.save()
    ctx.shadowColor = c.shadow
    ctx.shadowBlur = 30
    ctx.shadowOffsetY = 8
    ctx.fillStyle = c.card
    roundRect(ctx, x, y, w, h, r)
    ctx.fill()
    ctx.restore()
    ctx.save()
    roundRect(ctx, x, y, w, h, r)
    ctx.clip()
    ctx.filter = 'blur(18px)'
    ctx.drawImage(bg, 0, 0)
    ctx.filter = 'none'
    ctx.fillStyle = c.card
    ctx.fillRect(x, y, w, h)
    ctx.restore()
    if (c.cardBorder) {
        ctx.save()
        ctx.strokeStyle = c.cardBorder
        ctx.lineWidth = 1
        roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r)
        ctx.stroke()
        ctx.restore()
    }
}

function drawNativeMenu(P, bg, labels, top, x) {
    const { ctx, theme: t } = P
    const n = LAYOUT.native.menu
    const labelX = x + n.labelPad
    const iconCx = x + n.w - n.iconPad
    const rows = n.rows
    const mainH = rows.length * n.rowH
    const y0 = top

    drawNativeCard(P, bg, x, y0, n.w, mainH, n.r)
    const moreY = y0 + mainH + n.gap
    drawNativeCard(P, bg, x, moreY, n.w, n.rowH, n.r)

    const items = rows.map((row, i) => ({ ...row, cy: y0 + i * n.rowH + n.rowH / 2 }))
    items.push({ ...n.more, cy: moreY + n.rowH / 2 })

    ctx.save()
    ctx.strokeStyle = t.menu.separator
    ctx.lineWidth = 1
    for (let i = 1; i < rows.length; i++) {
        const ly = Math.round(y0 + i * n.rowH) + 0.5
        ctx.beginPath()
        ctx.moveTo(x, ly)
        ctx.lineTo(x + n.w, ly)
        ctx.stroke()
    }
    ctx.restore()

    for (const it of items) {
        const color = it.danger ? t.menu.danger : t.menu.text
        ctx.save()
        ctx.fillStyle = color
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        const label = P.fit(String(labels[it.key] ?? ''), iconCx - labelX - 30, n.fontSize, n.weight)
        P.text(label, labelX, it.cy + 1, n.fontSize, n.weight)
        ctx.restore()
        drawIcon(ctx, it.icon, iconCx, it.cy, it.danger ? t.menu.danger : t.menu.icon, 'native')
    }
}

async function paint(opt) {
    const { theme, families, emojiMap, labels, image, scale, timeout } = opt
    const { W, H, margin } = LAYOUT
    const bg = await makeBackground(theme, timeout)

    const canvas = createCanvas(Math.round(W * scale), Math.round(H * scale))
    const ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)
    const P = new Painter(ctx, { families, emojiMap, theme, emojiOpts: opt.emojiOpts })
    P.ticks = opt.ticks
    P.avatarImg = opt.avatarImage || null
    P.avatarName = String(opt.name || '').trim()
    const seed = hashString(P.avatarName || 'anon')
    P.nameColor = opt.nameColor || NAME_COLORS[seed % NAME_COLORS.length]
    P.avatarColor = opt.avatarColor || NAME_COLORS[(seed >>> 3) % NAME_COLORS.length]

    const style = opt.style || theme.style || 'glass'
    opt.resolvedStyle = style
    ctx.drawImage(bg, 0, 0)
    if (opt.statusBar !== false) drawStatusBar(P, opt)

    const L = layoutBubble(P, image, opt)
    const by = LAYOUT.bubble.anchor - L.h
    const p = LAYOUT.pill
    const right = L.out
    const edge = right ? W - margin : L.x
    const place = (w, x) => (right ? edge - w - x : edge - x)

    if (opt.reactionBar !== false) {
        const pillTop = Math.min(p.y, by - p.gap - p.h)
        ctx.save()
        ctx.translate(place(p.w, p.x), pillTop - p.y)
        await drawEmojiBar(P, opt)
        ctx.restore()
    }
    await drawBubble(P, L, by)
    if (opt.menu !== false) {
        if (style === 'native') {
            const n = LAYOUT.native.menu
            drawNativeMenu(P, bg, labels, LAYOUT.bubble.anchor + n.top, right ? edge - n.w : edge)
        } else {
            const m = LAYOUT.menu
            const dx = place(m.w, m.x)
            P.dx = dx
            ctx.save()
            ctx.translate(dx, 0)
            drawMenu(P, bg, labels)
            ctx.restore()
        }
    }
    return canvas
}

module.exports = { paint }
