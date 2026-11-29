const { writeFileSync } = require('fs')
const { IQC } = require('iqc-maker')

const iqc = new IQC({ theme: 'pink', locale: 'id' })

iqc.render({ text: 'halo dari CommonJS 👋', reply: { name: 'Ditzzx', text: 'tes reply' } })
    .then(buf => writeFileSync('iqc-cjs.png', buf))
