import { render, listThemes, resolveTheme } from 'iqc-maker'

const MEDIA_LABEL = {
    imageMessage: '📷 Foto',
    videoMessage: '🎥 Video',
    stickerMessage: '🏷️ Stiker',
    audioMessage: '🎤 Audio',
    documentMessage: '📄 Dokumen',
    locationMessage: '📍 Lokasi',
    contactMessage: '👤 Kontak',
}

const quotedPreview = qm => {
    const t = String(qm.text || '').trim()
    const label = MEDIA_LABEL[qm.mtype]
    if (!t) return label || 'Pesan'
    return label && /image|video/.test(qm.mtype) ? label.split(' ')[0] + ' ' + t : t
}

const quotedName = async (conn, qm) => {
    if (qm.name) return qm.name
    try {
        const n = await conn.getName(qm.sender)
        if (n) return n
    } catch {}
    return '+' + String(qm.sender || '').split('@')[0]
}

const makeUI = (title, content) =>
    `┌─𓊈 ${title} 𓊉\n│ \n` +
    content.split('\n').map(line => `│ ${line}`).join('\n') +
    `\n│ \n└───────────────╼\n> © ERINE-AI`

let handler = async (m, { conn, args, usedPrefix, command }) => {
    if (args[0] === 'themes' || args[0] === 'tema') {
        const groups = {}
        for (const t of listThemes()) {
            if (!groups[t.category]) groups[t.category] = []
            groups[t.category].push(t.name)
        }
        const body = Object.entries(groups).map(([k, v]) => `*${k}*\n${v.join(', ')}`).join('\n\n')
        return conn.sendMessage(m.chat, { text: makeUI('I Q C  T H E M E S', body) }, { quoted: m })
    }

    let theme = 'whatsapp'
    if (args[0] && args[0].startsWith('-')) {
        const picked = resolveTheme(args.shift().slice(1))
        if (!picked) return conn.sendMessage(m.chat, { text: makeUI('I Q C', `⚠️ Tema tidak ada.\nKetik ${usedPrefix + command} themes`) }, { quoted: m })
        theme = picked
    }

    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''
    const isImage = /image\/(jpe?g|png|webp)/.test(mime)

    let text = args.join(' ').trim()
    let reply = null
    const parts = text.split('|').map(s => s.trim())

    if (parts.length >= 3 && parts[0]) {
        text = parts[0]
        reply = { name: parts[1], text: parts.slice(2).join(' | ') }
    } else if (m.quoted && text && !isImage) {
        reply = { name: await quotedName(conn, m.quoted), text: quotedPreview(m.quoted) }
    } else if (!text) {
        text = m.quoted?.text || ''
    }

    if (!text && !isImage) {
        const help =
            `⚠️ Kirim atau balas teks/gambar\n\n` +
            `*Biasa:* ${usedPrefix + command} halo semua\n` +
            `*Tema:* ${usedPrefix + command} -hitam halo semua\n` +
            `*Reply:* balas chat lalu ketik ${usedPrefix + command} teks\n` +
            `*Manual:* ${usedPrefix + command} teks | nama | pesan dibalas\n` +
            `*List tema:* ${usedPrefix + command} themes`
        return conn.sendMessage(m.chat, { text: makeUI('I Q C', help) }, { quoted: m })
    }

    await m.react('⏳')
    try {
        const buffer = await render({
            text,
            image: isImage ? await q.download() : null,
            reply,
            theme,
            timeZone: 'Asia/Jakarta',
            network: '4G',
            signal: 4,
            battery: 90,
            charging: true,
        })
        await conn.sendMessage(m.chat, { image: buffer, caption: makeUI('S U C C E S S', `✅ _Tema: ${theme}_`) }, { quoted: m })
        await m.react('✅')
    } catch (err) {
        await m.react('❌')
        await conn.sendMessage(m.chat, { text: makeUI('E R R O R', `⚠️ ${err.message}`) }, { quoted: m })
    }
}

handler.help = ['iqc <teks>', 'iqc -<tema> <teks>', 'iqc teks | nama | pesan', 'iqc themes']
handler.tags = ['maker']
handler.command = /^(iqc|iqcblue)$/i
handler.limit = true

export default handler
