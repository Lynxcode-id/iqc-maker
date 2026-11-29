import { writeFile } from 'fs/promises'
import { render } from 'iqc-maker'

const buffer = await render({
    text: 'jangan ganggu pacarku jangan ganggu pacar ku',
    reply: { name: 'Lynx decode - acc 1', text: 'jangan ganggu pacarku nanti aku jadi cemburuuuuuu' },
    theme: 'black',
    time: '00.56',
})

await writeFile('iqc.png', buffer)
