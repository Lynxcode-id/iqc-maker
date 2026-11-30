'use strict'

const { Path2D } = require('@napi-rs/canvas')

const ICONS = {
    reply: [{ d: 'M9.3356 5.47875L5.3633 9.00968C3.7947 10.404 3.0104 11.1012 3.0104 11.9993C3.0104 12.8975 3.7947 13.5946 5.3633 14.989L9.3356 18.5199C10.0516 19.1563 10.4097 19.4746 10.7048 19.342C11 19.2095 11 18.7305 11 17.7725V15.4279C14.6 15.4279 18.5 17.1422 20 19.9993C20 10.8565 14.6667 8.57075 11 8.57075V6.22616C11 5.26817 11 4.78917 10.7048 4.65662C10.4097 4.52407 10.0516 4.8423 9.3356 5.47875Z' }],
    forward: [{ d: 'M14.6644 5.47875L18.6367 9.00968C20.2053 10.404 20.9896 11.1012 20.9896 11.9993C20.9896 12.8975 20.2053 13.5946 18.6367 14.989L14.6644 18.5199C13.9484 19.1563 13.5903 19.4746 13.2952 19.342C13 19.2095 13 18.7305 13 17.7725V15.4279C9.4 15.4279 5.5 17.1422 4 19.9993C4 10.8565 9.33333 8.57075 13 8.57075V6.22616C13 5.26817 13 4.78917 13.2952 4.65662C13.5903 4.52407 13.9484 4.8423 14.6644 5.47875Z' }],
    copy: [
        { d: 'M9.2 7.2V5.7C9.2 4.6 10 3.7 11.1 3.7H14.4L18.6 7.9V14.4C18.6 15.5 17.7 16.3 16.6 16.3H15.1' },
        { d: 'M14.4 3.7V7.9H18.6' },
        { d: 'M10 7.2H7.3C6.2 7.2 5.3 8.1 5.3 9.2V18.2C5.3 19.3 6.2 20.2 7.3 20.2H13.1C14.2 20.2 15.1 19.3 15.1 18.2V12.3L10 7.2Z' },
        { d: 'M10 7.2V12.3H15.1' },
    ],
    star: [{ d: 'M12 2.5l2.92 6.13 6.72.88-4.92 4.65 1.24 6.64L12 17.55l-5.96 3.25 1.24-6.64-4.92-4.65 6.72-.88L12 2.5z' }],
    trash: [
        { d: 'M4.5 6.6H19.5' },
        { d: 'M9 6.6V4.7C9 3.95 9.55 3.4 10.3 3.4H13.7C14.45 3.4 15 3.95 15 4.7V6.6' },
        { d: 'M6.3 6.6L7.2 18.6C7.3 19.8 8.2 20.7 9.4 20.7H14.6C15.8 20.7 16.7 19.8 16.8 18.6L17.7 6.6' },
        { d: 'M9.5 9.8V17.3M12 9.8V17.3M14.5 9.8V17.3' },
    ],
    more: [
        { d: 'M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0z' },
        { d: 'M6.7 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z', fill: true },
        { d: 'M10.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z', fill: true },
        { d: 'M14.9 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z', fill: true },
    ],
}

const NATIVE_ICONS = {
    reply: [{ d: 'M9 14 4 9l5-5' }, { d: 'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11' }],
    forward: [{ d: 'm15 14 5-5-5-5' }, { d: 'M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13' }],
    copy: [
        { d: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z' },
        { d: 'M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2' },
    ],
    star: [{ d: 'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z' }],
    trash: [
        { d: 'M3 6h18' },
        { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' },
        { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' },
        { d: 'M10 11v6' },
        { d: 'M14 11v6' },
    ],
    more: [
        { d: 'M3.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z', fill: true },
        { d: 'M10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z', fill: true },
        { d: 'M17.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z', fill: true },
    ],
}

const SIZE = { reply: 30, forward: 30, copy: 37, star: 32, trash: 36, more: 32 }
const STROKE = { default: 2.6, trash: 2.3 }
const NATIVE_SIZE = { reply: 29, forward: 29, copy: 27, star: 30, trash: 29, more: 30 }
const NATIVE_STROKE = 2.2
const cache = new Map()

function drawIcon(ctx, name, cx, cy, color, set = 'glass') {
    const native = set === 'native'
    const ops = native ? NATIVE_ICONS[name] : ICONS[name]
    const size = (native ? NATIVE_SIZE[name] : SIZE[name]) || 30
    const k = size / 24
    ctx.save()
    ctx.translate(cx - size / 2, cy - size / 2)
    ctx.scale(k, k)
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = (native ? NATIVE_STROKE : STROKE[name] || STROKE.default) / k
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const op of ops) {
        let p = cache.get(op.d)
        if (!p) { p = new Path2D(op.d); cache.set(op.d, p) }
        if (op.fill) ctx.fill(p)
        else ctx.stroke(p)
    }
    ctx.restore()
}

module.exports = { drawIcon, ICONS, NATIVE_ICONS }
