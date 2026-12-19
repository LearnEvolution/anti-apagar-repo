import makeWASocket, { useMultiFileAuthState, DisconnectReason, jidNormalizedUser, downloadMediaMessage } from '@whiskeysockets/baileys'
import pino from 'pino'
import fs from 'fs'
import { execFile } from 'child_process'

const logger = pino({ level: 'silent' })
const PHONE = process.env.PHONE
const FILE = './mensagens.json'
const IGNORAR_GRUPOS = false
fs.mkdirSync('midias', { recursive: true })
let db = {}
try { db = JSON.parse(fs.readFileSync(FILE)) } catch {}
const salvar = () => fs.writeFileSync(FILE, JSON.stringify(db))

const hora = (ms) => new Date(ms).toLocaleString('pt-BR', {
  timeZone: 'America/Recife', day: '2-digit', month: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit'
})

const fila = []
let falando = false
const proximo = () => {
  const texto = fila.shift()
  if (!texto) { falando = false; return }
  falando = true
  execFile('termux-tts-speak', ['-l', 'pt', '-n', 'BR', '-s', 'NOTIFICATION', '-r', '0.85', texto], { timeout: 15000 }, (e) => {
    console.log('voz:', texto, e ? e.message : 'ok')
    setTimeout(proximo, 1500)
  })
}
const falar = (texto) => {
  if (fila.length >= 4) return
  fila.push(texto, texto)
  if (!falando) proximo()
}

const contatos = {}
const guardarContato = (c) => {
  const nome = c.name || c.notify
  if (!nome) return
  for (const k of [c.id, c.lid, c.phoneNumber]) if (k) contatos[k] = nome
}

const ultimoAviso = {}

setInterval(() => {
  const limite = Date.now() - 24 * 3600 * 1000
  for (const id in db) {
    if (db[id].t < limite) {
      if (db[id].arq) try { fs.unlinkSync(db[id].arq) } catch {}
      delete db[id]
    }
  }
  salvar()
}, 3600 * 1000)

const TIPOS = {
  imageMessage: 'jpg', videoMessage: 'mp4', audioMessage: 'ogg',
  stickerMessage: 'webp', documentMessage: 'bin'
}

const pegarTexto = (msg) =>
  msg?.conversation || msg?.extendedTextMessage?.text ||
  msg?.imageMessage?.caption || msg?.videoMessage?.caption ||
  msg?.documentMessage?.caption || null

fs.mkdirSync('apagadas', { recursive: true })
fs.mkdirSync('fotos', { recursive: true })
let log = []
try { log = JSON.parse(fs.readFileSync('apagadas.json')) } catch {}

async function baixarFoto(sock, jid, num) {
  const arq = 'fotos/' + num + '.jpg'
  try {
    if (fs.existsSync(arq) && Date.now() - fs.statSync(arq).mtimeMs < 7 * 24 * 3600 * 1000) return arq
    const url = await sock.profilePictureUrl(jid, 'image')
    const r = await fetch(url)
    fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer()))
    return arq
  } catch { return fs.existsSync(arq) ? arq : null }
}

async function registrar(sock, salvo, id) {
  try {
    try { log = JSON.parse(fs.readFileSync('apagadas.json')) } catch {}
    if (log.some((x) => x.id === id)) return
    const num = String(salvo.num || '').replace(/\D/g, '')
    let arq = null
    if (salvo.arq && fs.existsSync(salvo.arq)) {
      arq = 'apagadas/' + Date.now() + '_' + salvo.arq.split('/').pop()
      fs.copyFileSync(salvo.arq, arq)
    }
    const jid = salvo.jid || (num + '@s.whatsapp.net')
    const foto = num ? await baixarFoto(sock, jid, num) : null
    log.push({
      id, nome: salvo.nome || salvo.de || 'Sem nome', num,
      grupo: salvo.grupo || null, tipo: salvo.tipo || 'texto',
      texto: salvo.texto || null, arq, foto,
      enviada: salvo.t, apagada: Date.now()
    })
    fs.writeFileSync('apagadas.json', JSON.stringify(log))
  } catch (e) { console.log('Erro registro:', e.message) }
}

async function iniciar() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const sock = makeWASocket({ auth: state, logger, markOnlineOnConnect: false })

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      const codigo = await sock.requestPairingCode(PHONE)
      console.log('CÓDIGO DE PAREAMENTO:', codigo)
    }, 3000)
  }

  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('contacts.upsert', (lista) => lista.forEach(guardarContato))
  sock.ev.on('contacts.update', (lista) => lista.forEach(guardarContato))

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ Conectado!')
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      if (code !== DisconnectReason.loggedOut) iniciar()
      else console.log('Deslogado. Apague a pasta auth e refaça.')
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    for (const m of messages) {
      try {
        const rev = m.message?.protocolMessage
        if (rev && (rev.type === 0 || rev.type === 'REVOKE')) {
          const salvo = db[rev.key?.id]
          if (!salvo) continue
          const eu = jidNormalizedUser(sock.user.id)
          let cab = `🗑️ *Mensagem apagada*\n👤 ${salvo.nome} (+${salvo.num})`
          if (salvo.grupo) cab += `\n👥 Grupo: ${salvo.grupo}`
          cab += `\n🕐 Enviada: ${hora(salvo.t)}\n🕐 Apagada: ${hora(Date.now())}`
          const legenda = `${cab}${salvo.texto ? '\n\n' + salvo.texto : ''}`
          await registrar(sock, salvo, rev.key.id)

          if (type === 'notify') falar((salvo.nome || salvo.de || 'Alguém') + ' excluiu uma mensagem')

          if (salvo.arq && fs.existsSync(salvo.arq)) {
            const buf = fs.readFileSync(salvo.arq)
            if (salvo.tipo === 'imageMessage') await sock.sendMessage(eu, { image: buf, caption: legenda })
            else if (salvo.tipo === 'videoMessage') await sock.sendMessage(eu, { video: buf, caption: legenda })
            else if (salvo.tipo === 'documentMessage') await sock.sendMessage(eu, { document: buf, fileName: salvo.nomeArq || 'arquivo', mimetype: salvo.mime, caption: legenda })
            else if (salvo.tipo === 'audioMessage') {
              await sock.sendMessage(eu, { text: cab + '\n🎤 (áudio abaixo)' })
              await sock.sendMessage(eu, { audio: buf, mimetype: salvo.mime || 'audio/ogg; codecs=opus' })
            } else if (salvo.tipo === 'stickerMessage') {
              await sock.sendMessage(eu, { text: cab + '\n🖼️ (figurinha abaixo)' })
              await sock.sendMessage(eu, { sticker: buf })
            }
          } else {
            await sock.sendMessage(eu, { text: legenda })
          }
          continue
        }

        if (m.key.fromMe || !m.message) continue

        const chat = m.key.remoteJid
        if (chat === 'status@broadcast') continue
        const ehGrupo = chat.endsWith('@g.us')
        if (ehGrupo && IGNORAR_GRUPOS) continue
        const jid = m.key.participantAlt || m.key.remoteJidAlt || m.key.participant || chat
        const nome = contatos[jid] || contatos[chat] || m.pushName || 'Alguém'
        const info = {
          jid,
          nome,
          num: jid.split('@')[0].split(':')[0],
          t: Date.now()
        }
        if (ehGrupo) {
          try { info.grupo = (await sock.groupMetadata(chat)).subject } catch { info.grupo = 'Grupo' }
        }

        if (type === 'notify') {
          const agora = Date.now()
          if (!ultimoAviso[jid] || agora - ultimoAviso[jid] > 8000) {
            ultimoAviso[jid] = agora
            falar(info.grupo ? `${nome} mandou uma mensagem no grupo ${info.grupo}` : `${nome} mandou uma mensagem`)
          }
        }

        const tipo = Object.keys(m.message).find(k => TIPOS[k])
        if (tipo && type === 'notify') {
          const buf = await downloadMediaMessage(m, 'buffer', {}, {
            logger, reuploadRequest: sock.updateMediaMessage
          })
          const arq = `midias/${m.key.id}.${TIPOS[tipo]}`
          fs.writeFileSync(arq, buf)
          db[m.key.id] = {
            ...info, tipo, arq, texto: pegarTexto(m.message),
            mime: m.message[tipo].mimetype, nomeArq: m.message[tipo].fileName
          }
          salvar()
        } else {
          const texto = pegarTexto(m.message)
          if (texto) {
            db[m.key.id] = { ...info, texto }
            salvar()
          }
        }
      } catch (e) {
        console.log('Erro:', e.message)
      }
    }
  })
}
iniciar()
