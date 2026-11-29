const { mkdirSync, writeFileSync } = require('fs')
const { join } = require('path')
const { IQC, listThemes } = require('..')

const out = join(process.cwd(), 'iqc-themes')
mkdirSync(out, { recursive: true })

const iqc = new IQC()

;(async () => {
    for (const t of listThemes()) {
        const buf = await iqc.render({
            theme: t.name,
            text: `Tema ${t.label} ✨`,
            reply: { name: 'iqc-maker', text: `${t.category} • ${t.mode}` },
        })
        writeFileSync(join(out, `${t.name}.png`), buf)
        console.log('✔', t.name)
    }
})()
