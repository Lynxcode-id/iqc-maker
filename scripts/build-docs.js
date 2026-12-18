'use strict'

const { promises: fs } = require('fs')
const { join } = require('path')
const { listThemes, getTheme } = require('..')
const pkg = require('../package.json')

const root = join(__dirname, '..')

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function changelogHtml(md) {
    const out = []
    let open = false
    let list = false
    let first = true
    for (const raw of md.split('\n')) {
        const line = raw.trimEnd()
        const rel = line.match(/^## (.+)/)
        if (rel) {
            if (list) { out.push('</ul>'); list = false }
            if (open) out.push('</div>')
            out.push(`<div class="rel${first ? ' cur' : ''}"><h3>${esc(rel[1])}</h3>`)
            open = true
            first = false
            continue
        }
        const sub = line.match(/^### (.+)/)
        if (sub) {
            if (list) { out.push('</ul>'); list = false }
            out.push(`<p style="margin:10px 0 0;font-weight:600">${esc(sub[1])}</p>`)
            continue
        }
        const li = line.match(/^\s*- (.+)/)
        if (li) {
            if (!list) { out.push('<ul>'); list = true }
            out.push(`<li>${esc(li[1]).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')}</li>`)
        }
    }
    if (list) out.push('</ul>')
    if (open) out.push('</div>')
    return out.join('\n')
}

async function main() {
    const themes = listThemes().map(t => {
        const th = getTheme(t.name)
        const g = th.background.gradient && th.background.gradient.length ? th.background.gradient : ['#000', '#111']
        const chat = th.background.chat
        return {
            name: t.name,
            label: t.label,
            mode: t.mode,
            category: t.category,
            bg: g.length > 1 ? g : [g[0], g[0]],
            in: th.bubble.bg,
            out: th.bubble.outBg || th.bubble.bg,
            text: th.bubble.text,
            outText: th.bubble.outText || th.bubble.text,
            pillBg: th.pill.bg,
            accent: th.reply.bar,
            ink: t.mode === 'dark' || (chat && t.mode !== 'light') ? '#ffffff' : th.statusBar.text
        }
    })
    const tpl = await fs.readFile(join(__dirname, 'docs-template.html'), 'utf8')
    const changelog = changelogHtml(await fs.readFile(join(root, 'CHANGELOG.md'), 'utf8'))
    const html = tpl
        .replace(/__VERSION__/g, pkg.version)
        .replace(/__THEMECOUNT__/g, String(themes.length))
        .replace('__CHANGELOG__', () => changelog)
        .replace('__THEMES__', () => JSON.stringify(themes))
    await fs.mkdir(join(root, 'docs'), { recursive: true })
    await fs.writeFile(join(root, 'docs', 'index.html'), html)
    console.log(`docs/index.html — ${themes.length} tema, v${pkg.version}`)
}

main().catch(e => { console.error(e); process.exit(1) })
