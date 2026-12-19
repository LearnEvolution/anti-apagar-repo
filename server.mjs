import http from 'http'
import fs from 'fs'
import path from 'path'

const PORTA = Number(process.env.PORTA) || 3000
const TIPOS = {
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.ogg': 'audio/ogg', '.bin': 'application/octet-stream'
}

const PAGINA = `<!doctype html>
<html lang="pt-BR" class="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mensagens apagadas</title>
<script src="https://cdn.tailwindcss.com/3.4.17"></script>
<script>
tailwind.config = {
  darkMode: 'class',
  theme: { extend: {
    keyframes: {
      subir: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      brilho: { '0%,100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
      flash: { '0%': { boxShadow: '0 0 0 0 rgba(16,185,129,.8)' }, '100%': { boxShadow: '0 0 0 16px rgba(16,185,129,0)' } },
      zoom: { '0%': { opacity: 0, transform: 'scale(.92)' }, '100%': { opacity: 1, transform: 'scale(1)' } }
    },
    animation: {
      subir: 'subir .45s ease-out both', brilho: 'brilho 6s ease infinite',
      flash: 'flash 1.2s ease-out 3', zoom: 'zoom .25s ease-out both'
    }
  } }
}
</script>
<style>@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}</style>
</head>
<body class="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-cyan-50 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 dark:text-slate-100">

<header class="sticky top-0 z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
  <div class="mx-auto max-w-3xl space-y-2 p-3">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="animate-brilho bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-500 bg-[length:200%_200%] bg-clip-text text-xl font-extrabold text-transparent">🗑️ Mensagens apagadas</h1>
        <div class="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span class="relative flex h-2.5 w-2.5"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span></span>
          ao vivo
        </div>
      </div>
      <div class="flex gap-2">
        <button id="csv" class="rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-sm font-semibold text-white shadow transition hover:scale-105 hover:shadow-lg active:scale-95">CSV</button>
        <button id="tema" class="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1.5 text-sm font-semibold text-white shadow transition hover:scale-105 hover:shadow-lg active:scale-95">🌙</button>
      </div>
    </div>
    <input id="busca" placeholder="🔎 Buscar nome, número ou texto"
      class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base outline-none transition focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800">
    <div class="grid grid-cols-3 gap-2">
      <select id="pessoa" class="min-w-0 rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"><option value="">Todas as pessoas</option></select>
      <select id="periodo" class="min-w-0 rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
        <option value="tudo">Todo período</option><option value="hoje">Hoje</option><option value="7">7 dias</option><option value="30">30 dias</option>
      </select>
      <select id="origem" class="min-w-0 rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
        <option value="">Conversas e grupos</option><option value="conversa">Só conversas</option><option value="grupo">Só grupos</option>
      </select>
    </div>
    <div id="chips" class="flex gap-2 overflow-x-auto p-1"></div>
  </div>
</header>

<main class="mx-auto max-w-3xl space-y-4 p-3">
  <section id="stats" class="grid grid-cols-2 gap-2 sm:grid-cols-4"></section>
  <section id="lista" class="space-y-3"></section>
</main>

<div id="luz" class="fixed inset-0 z-20 hidden items-center justify-center bg-black/90 p-3">
  <img id="luzimg" class="max-h-full max-w-full animate-zoom rounded-lg">
</div>

<script>
var dados = []
var tipoSel = 'todos'
var TZ = 'America/Recife'
var conhecidos = {}
var novos = {}
var primeira = true
var ROTULOS = {
  texto: ['💬', 'Texto'], imageMessage: ['🖼️', 'Foto'], videoMessage: ['🎬', 'Vídeo'],
  audioMessage: ['🎤', 'Áudio'], stickerMessage: ['🏷️', 'Figurinha'], documentMessage: ['📄', 'Documento']
}
var BADGE = {
  texto: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  imageMessage: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  videoMessage: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  audioMessage: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
}
var BADGE_PADRAO = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
var CHIPS = [['todos', 'Todos'], ['texto', '💬 Texto'], ['foto', '🖼️ Foto'], ['video', '🎬 Vídeo'], ['audio', '🎤 Áudio'], ['outros', '📄 Outros']]
var CHIP_COR = {
  todos: 'from-emerald-500 to-teal-500', texto: 'from-sky-500 to-blue-500',
  foto: 'from-violet-500 to-fuchsia-500', video: 'from-pink-500 to-rose-500',
  audio: 'from-amber-400 to-orange-500', outros: 'from-slate-500 to-slate-600'
}
var STAT_COR = [
  'from-emerald-500 to-teal-600', 'from-sky-500 to-indigo-600',
  'from-fuchsia-500 to-purple-600', 'from-amber-500 to-orange-600'
]

function el(t, c, x) {
  var e = document.createElement(t)
  if (c) e.className = c
  if (x != null) e.textContent = x
  return e
}
function dia(ms) { return new Date(ms).toLocaleDateString('pt-BR', { timeZone: TZ }) }
function hora(ms) { return new Date(ms).toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit' }) }
function rotuloDia(ms) {
  var d = dia(ms)
  if (d === dia(Date.now())) return 'Hoje'
  if (d === dia(Date.now() - 86400000)) return 'Ontem'
  return d
}
function duracao(a, b) {
  var s = Math.max(0, Math.round((b - a) / 1000))
  if (s < 60) return s + ' s'
  if (s < 3600) return Math.round(s / 60) + ' min'
  return Math.round(s / 3600) + ' h'
}
function cor(nome) {
  var h = 0
  for (var i = 0; i < nome.length; i++) h = (h * 31 + nome.charCodeAt(i)) % 360
  return 'hsl(' + h + ',55%,42%)'
}
function grupoTipo(d) {
  if (d.tipo === 'texto') return 'texto'
  if (d.tipo === 'imageMessage') return 'foto'
  if (d.tipo === 'videoMessage') return 'video'
  if (d.tipo === 'audioMessage') return 'audio'
  return 'outros'
}
function passa(d) {
  var q = document.getElementById('busca').value.toLowerCase()
  var p = document.getElementById('pessoa').value
  var per = document.getElementById('periodo').value
  var ori = document.getElementById('origem').value
  if (p && (d.num || d.nome) !== p) return false
  if (tipoSel !== 'todos' && grupoTipo(d) !== tipoSel) return false
  if (ori === 'grupo' && !d.grupo) return false
  if (ori === 'conversa' && d.grupo) return false
  if (per === 'hoje' && dia(d.apagada) !== dia(Date.now())) return false
  if ((per === '7' || per === '30') && Date.now() - d.apagada > Number(per) * 86400000) return false
  if (q) {
    var alvo = (d.nome + ' ' + d.num + ' ' + (d.texto || '') + ' ' + (d.grupo || '')).toLowerCase()
    if (alvo.indexOf(q) < 0) return false
  }
  return true
}

function contar(e, alvo) {
  var ini = performance.now()
  function passo(t) {
    var p = Math.min(1, (t - ini) / 700)
    e.textContent = String(Math.round(alvo * p))
    if (p < 1) requestAnimationFrame(passo)
  }
  requestAnimationFrame(passo)
}

function estatisticas() {
  var s = document.getElementById('stats')
  s.textContent = ''
  var hoje = dados.filter(function (d) { return dia(d.apagada) === dia(Date.now()) }).length
  var pessoas = {}
  dados.forEach(function (d) {
    var k = d.num || d.nome
    pessoas[k] = pessoas[k] || { nome: d.nome, n: 0 }
    pessoas[k].n++
  })
  var lista = Object.keys(pessoas).map(function (k) { return pessoas[k] }).sort(function (a, b) { return b.n - a.n })
  var top = lista.length ? lista[0].nome + ' (' + lista[0].n + ')' : '-'
  var itens = [['Total', dados.length], ['Hoje', hoje], ['Pessoas', lista.length], ['Mais apagou', top]]
  itens.forEach(function (i, idx) {
    var c = el('div', 'animate-subir rounded-2xl bg-gradient-to-br ' + STAT_COR[idx] + ' p-3 text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl')
    c.style.animationDelay = (idx * 80) + 'ms'
    c.appendChild(el('div', 'text-xs opacity-80', i[0]))
    var v = el('div', 'truncate text-xl font-extrabold', '0')
    if (typeof i[1] === 'number') contar(v, i[1])
    else v.textContent = i[1]
    c.appendChild(v)
    s.appendChild(c)
  })
}

function montarPessoas() {
  var sel = document.getElementById('pessoa')
  var atual = sel.value
  sel.textContent = ''
  var o0 = el('option', null, 'Todas as pessoas')
  o0.value = ''
  sel.appendChild(o0)
  var vistos = {}
  dados.forEach(function (d) {
    var k = d.num || d.nome
    if (vistos[k]) return
    vistos[k] = 1
    var o = el('option', null, d.nome)
    o.value = k
    sel.appendChild(o)
  })
  sel.value = atual
}

function montarChips() {
  var box = document.getElementById('chips')
  box.textContent = ''
  CHIPS.forEach(function (c) {
    var ativo = tipoSel === c[0]
    var base = 'shrink-0 rounded-full px-3 py-1 text-sm font-medium transition duration-200 active:scale-95 '
    var estilo = ativo
      ? 'scale-105 bg-gradient-to-r ' + CHIP_COR[c[0]] + ' text-white shadow-lg'
      : 'bg-white/70 hover:scale-105 hover:shadow dark:bg-slate-800'
    var b = el('button', base + estilo, c[1])
    b.onclick = function () { tipoSel = c[0]; montarChips(); desenhar() }
    box.appendChild(b)
  })
}

function cartao(d, n) {
  var card = el('div', 'animate-subir rounded-2xl bg-white/90 p-3 shadow-sm ring-1 ring-slate-200/60 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl dark:bg-slate-900/80 dark:ring-slate-800')
  card.style.animationDelay = Math.min(n * 40, 400) + 'ms'
  if (novos[d.id]) card.classList.add('animate-flash')
  var topo = el('div', 'flex items-center gap-3')
  if (d.foto) {
    var img = el('img', 'h-12 w-12 flex-none cursor-pointer rounded-full object-cover ring-2 ring-emerald-400/60 transition hover:scale-110')
    img.src = '/f/' + d.foto
    img.onclick = function () { abrirLuz(img.src) }
    topo.appendChild(img)
  } else {
    var av = el('div', 'flex h-12 w-12 flex-none items-center justify-center rounded-full text-xl font-bold text-white ring-2 ring-emerald-400/60', (d.nome || '?').charAt(0).toUpperCase())
    av.style.background = cor(d.nome || '?')
    topo.appendChild(av)
  }
  var info = el('div', 'min-w-0 flex-1')
  info.appendChild(el('div', 'truncate font-semibold', d.nome))
  info.appendChild(el('div', 'truncate text-xs text-slate-500 dark:text-slate-400', '+' + d.num + (d.grupo ? ' · 👥 ' + d.grupo : '')))
  topo.appendChild(info)
  var r = ROTULOS[d.tipo] || ['📄', 'Outro']
  topo.appendChild(el('span', 'flex-none rounded-full px-2 py-1 text-xs font-medium ' + (BADGE[d.tipo] || BADGE_PADRAO), r[0] + ' ' + r[1]))
  card.appendChild(topo)

  if (d.texto) card.appendChild(el('div', 'mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-100 p-3 dark:bg-slate-800', d.texto))
  if (d.arq) {
    var u = '/f/' + d.arq
    var ext = d.arq.split('.').pop()
    var m
    if (ext === 'jpg' || ext === 'webp' || ext === 'svg') {
      m = el('img', 'mt-3 max-h-80 cursor-pointer rounded-xl transition hover:scale-[1.02]')
      m.src = u
      m.onclick = function () { abrirLuz(u) }
    } else if (ext === 'mp4') { m = el('video', 'mt-3 w-full rounded-xl'); m.src = u; m.controls = true }
    else if (ext === 'ogg') { m = el('audio', 'mt-3 w-full'); m.src = u; m.controls = true }
    else { m = el('a', 'mt-3 inline-block text-emerald-500 underline', 'Abrir arquivo'); m.href = u }
    card.appendChild(m)
  }

  var rodape = el('div', 'mt-3 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400')
  rodape.appendChild(el('span', null, 'Enviada ' + hora(d.enviada) + ' · apagada ' + hora(d.apagada) + ' (após ' + duracao(d.enviada, d.apagada) + ')'))
  var rem = el('button', 'flex-none rounded-lg px-2 py-1 text-red-500 transition hover:bg-red-500 hover:text-white active:scale-95', 'Remover')
  rem.onclick = function () {
    if (!confirm('Remover este item do painel?')) return
    fetch('/apagar?id=' + encodeURIComponent(d.id), { method: 'POST', headers: { 'X-Painel': '1' } }).then(function () { carregar(true) })
  }
  rodape.appendChild(rem)
  card.appendChild(rodape)
  return card
}

function desenhar() {
  var lista = document.getElementById('lista')
  lista.textContent = ''
  var ultimo = ''
  var n = 0
  dados.forEach(function (d) {
    if (!passa(d)) return
    var rd = rotuloDia(d.apagada)
    if (rd !== ultimo) {
      lista.appendChild(el('h2', 'pt-2 text-sm font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400', rd))
      ultimo = rd
    }
    lista.appendChild(cartao(d, n))
    n++
  })
  if (!n) lista.appendChild(el('div', 'animate-subir py-16 text-center text-slate-500', 'Nenhuma mensagem apagada encontrada.'))
}

function carregar(forcar) {
  fetch('/api').then(function (r) { return r.json() }).then(function (j) {
    if (!forcar && j.length === dados.length) return
    novos = {}
    j.forEach(function (d) {
      if (!primeira && !conhecidos[d.id]) novos[d.id] = true
      conhecidos[d.id] = true
    })
    primeira = false
    dados = j.slice().sort(function (a, b) { return b.apagada - a.apagada })
    estatisticas()
    montarPessoas()
    desenhar()
  })
}

function abrirLuz(src) {
  document.getElementById('luzimg').src = src
  var l = document.getElementById('luz')
  l.classList.remove('hidden')
  l.classList.add('flex')
}
document.getElementById('luz').onclick = function () {
  this.classList.add('hidden')
  this.classList.remove('flex')
}

function aplicarTema(escuro) {
  document.documentElement.classList.toggle('dark', escuro)
  document.getElementById('tema').textContent = escuro ? '🌙' : '☀️'
  try { localStorage.setItem('tema', escuro ? 'escuro' : 'claro') } catch (e) {}
}
var salvo = null
try { salvo = localStorage.getItem('tema') } catch (e) {}
aplicarTema(salvo !== 'claro')
document.getElementById('tema').onclick = function () {
  aplicarTema(!document.documentElement.classList.contains('dark'))
}

document.getElementById('csv').onclick = function () {
  var NL = String.fromCharCode(10)
  var cel = function (v) { return '"' + String(v == null ? '' : v).split('"').join('""') + '"' }
  var linhas = [['Nome', 'Numero', 'Grupo', 'Tipo', 'Texto', 'Enviada', 'Apagada'].map(cel).join(',')]
  dados.filter(passa).forEach(function (d) {
    linhas.push([d.nome, d.num, d.grupo, (ROTULOS[d.tipo] || ['', 'Outro'])[1], d.texto,
      dia(d.enviada) + ' ' + hora(d.enviada), dia(d.apagada) + ' ' + hora(d.apagada)].map(cel).join(','))
  })
  var blob = new Blob([String.fromCharCode(65279) + linhas.join(NL)], { type: 'text/csv;charset=utf-8' })
  var a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'mensagens-apagadas.csv'
  a.click()
}

;['busca', 'pessoa', 'periodo', 'origem'].forEach(function (id) {
  document.getElementById(id).addEventListener(id === 'busca' ? 'input' : 'change', desenhar)
})
montarChips()
carregar(true)
setInterval(function () { carregar(false) }, 10000)
</script></body></html>`

const lerLog = () => { try { return JSON.parse(fs.readFileSync('apagadas.json')) } catch { return [] } }

http.createServer((req, res) => {
  const host = req.headers.host
  if (host !== 'localhost:' + PORTA && host !== '127.0.0.1:' + PORTA) {
    res.writeHead(403); return res.end()
  }
  const url = new URL(req.url, 'http://localhost')

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    return res.end(PAGINA)
  }
  if (req.method === 'GET' && url.pathname === '/api') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify(lerLog()))
  }
  if (req.method === 'POST' && url.pathname === '/apagar') {
    if (req.headers['x-painel'] !== '1') { res.writeHead(403); return res.end() }
    const id = url.searchParams.get('id')
    const log = lerLog()
    const item = log.find((x) => x.id === id)
    if (item) {
      if (item.arq && item.arq === 'apagadas/' + path.basename(item.arq)) {
        try { fs.unlinkSync(item.arq) } catch {}
      }
      fs.writeFileSync('apagadas.json', JSON.stringify(log.filter((x) => x.id !== id)))
    }
    res.writeHead(200); return res.end('ok')
  }
  if (req.method === 'GET' && url.pathname.startsWith('/f/')) {
    const rel = decodeURIComponent(url.pathname.slice(3))
    const [pasta, nome] = rel.split('/')
    if ((pasta !== 'fotos' && pasta !== 'apagadas') || !nome || nome !== path.basename(nome)) {
      res.writeHead(404); return res.end()
    }
    const arq = path.join(pasta, nome)
    if (!fs.existsSync(arq)) { res.writeHead(404); return res.end() }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(nome)] || 'application/octet-stream' })
    return fs.createReadStream(arq).pipe(res)
  }
  res.writeHead(404); res.end()
}).listen(PORTA, '127.0.0.1', () => console.log('Painel em http://localhost:' + PORTA))
