'use strict'

const { promises: fs } = require('fs')
const { join } = require('path')
const assert = require('assert')
const { IQC, listThemes, getTheme, registerTheme, resolveTheme } = require('..')

const out = join(__dirname, 'output')
const fonts = process.env.IQC_TEST_FONTS
    ? Object.fromEntries(['regular', 'semibold', 'bold'].map((w, i) => [w, process.env.IQC_TEST_FONTS.split(',')[i]]))
    : undefined

async function main() {
    await fs.mkdir(out, { recursive: true })
    const iqc = new IQC({ fonts, offline: process.env.IQC_OFFLINE === '1', logger: false })

    assert.strictEqual(resolveTheme('hitam'), 'black')
    assert.strictEqual(resolveTheme('biru dark'), 'dark-blue')
    assert.strictEqual(resolveTheme('dark-merah'), 'dark-red')
    assert.throws(() => getTheme('nggak-ada'), RangeError)
    await assert.rejects(() => iqc.render({}), TypeError)

    registerTheme('lynx', { extends: 'black', reply: { bar: '#ff2d55', name: '#ff2d55' } })
    assert.strictEqual(getTheme('lynx').reply.bar, '#ff2d55')

    const reply = { name: 'Lynx decode - acc 1', text: 'jangan ganggu pacarku jangan ganggu pacar ku nanti aku jadi cemburuuuuuu' }
    const cases = [
        ['reply', { text: 'jangan ganggu pacarku jangan ganggu pacar ku', reply }],
        ['short', { text: 'oke' }],
        ['long', { text: 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. '.repeat(6) }],
        ['multiline', { text: 'baris satu\nbaris dua\nbaris tiga yang agak panjang sedikit', reply: { name: 'Ditzzx', text: 'tes reply', color: '#ff9500' } }],
        ['en', { text: 'hello world', locale: 'en', network: 'wifi', battery: 15, charging: false }],
    ]
    for (const [name, opts] of cases) await fs.writeFile(join(out, `case-${name}.png`), await iqc.render({ theme: 'blue', time: '00.56', ...opts }))

    const themes = listThemes()
    for (const t of themes) {
        const buf = await iqc.render({ theme: t.name, time: '00.56', text: 'jangan ganggu pacarku jangan ganggu pacar ku', reply })
        assert.ok(buf.length > 1000)
        await fs.writeFile(join(out, `theme-${t.name}.png`), buf)
    }
    const jpg = await iqc.render({ text: 'jpeg test', format: 'jpeg', scale: 2 })
    assert.strictEqual(jpg[0], 0xff)
    console.log(`ok — ${cases.length} case + ${themes.length} tema dirender ke ${out}`)
}

main().catch(e => { console.error(e); process.exit(1) })
