import { writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import { render, registerTheme, buildTheme } from 'iqc-maker'

registerTheme('lynx', {
    mode: 'dark',
    background: ['#05010a', '#0e0418', '#170726'],
    blobs: ['#ff2d55', '#bf5af2', '#5e5ce6', '#ff375f'],
    accent: '#ff2d55',
})

registerTheme('erine', {
    extends: 'pink',
    bubble: { bg: '#fff5fa' },
    reply: { bar: '#ff4f9a', name: '#ff4f9a' },
    menu: { danger: '#ff2d55' },
})

const neon = buildTheme({ mode: 'dark', background: ['#000', '#000', '#001a12'], blobs: ['#00ff9c', '#00e1ff', '#00ff9c', '#00b3ff'], accent: '#00ff9c' })

await writeFile('lynx.png', await render({ text: 'tema custom lynx', theme: 'lynx' }))
await writeFile('erine.png', await render({ text: 'tema turunan pink', theme: 'erine' }))
await writeFile('neon.png', await render({ text: 'tema object langsung', theme: neon }))
await writeFile('override.png', await render({
    text: 'override warna doang',
    theme: 'black',
    colors: { bubble: { bg: '#1a1a1a', text: '#00ff9c' }, reply: { bar: '#00ff9c' } },
}))
if (existsSync('./wallpaper.jpg')) await writeFile('wallpaper.png', await render({
    text: 'pakai wallpaper sendiri',
    theme: 'dark',
    background: { image: './wallpaper.jpg', dim: 0.25 },
}))
