import fs from 'fs'

const base = 'demo'
fs.mkdirSync(base + '/fotos', { recursive: true })
fs.mkdirSync(base + '/apagadas', { recursive: true })

const pessoas = [
  { nome: 'Ana Exemplo', num: '5500000000001', cor: '#10b981' },
  { nome: 'Bruno Teste', num: '5500000000002', cor: '#6366f1' },
  { nome: 'Carla Demo', num: '5500000000003', cor: '#ec4899' },
  { nome: 'Diego Ficticio', num: '5500000000004', cor: '#f59e0b' }
]

pessoas.forEach((p) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="' + p.cor + '"/><text x="64" y="86" font-size="64" text-anchor="middle" fill="white" font-family="sans-serif">' + p.nome[0] + '</text></svg>'
  fs.writeFileSync(base + '/fotos/' + p.num + '.svg', svg)
})

const imagem = (id, c1, c2, titulo) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="480" height="320" fill="url(#g)"/><text x="240" y="175" font-size="34" text-anchor="middle" fill="white" font-family="sans-serif">' + titulo + '</text></svg>'
  fs.writeFileSync(base + '/apagadas/' + id + '.svg', svg)
  return 'apagadas/' + id + '.svg'
}

const agora = Date.now()
const MIN = 60000
// [pessoa, tipo, texto, minutosAtras, segundosAteApagar, grupo, arquivo]
const itens = [
  [0, 'texto', 'Oi! Você vai no churrasco no sábado?', 3, 8, null, null],
  [1, 'texto', 'Mandei o endereço errado, desconsidera', 25, 14, null, null],
  [2, 'imageMessage', 'Olha que foto legal', 70, 40, null, imagem('demo1', '#8b5cf6', '#ec4899', 'Foto de exemplo')],
  [3, 'texto', 'Quem vai levar o bolo?', 180, 22, 'Grupo da Turma (exemplo)', null],
  [0, 'texto', 'Pode me ligar quando chegar?', 1500, 6, null, null],
  [1, 'imageMessage', null, 1600, 90, null, imagem('demo2', '#06b6d4', '#3b82f6', 'Outra foto de exemplo')],
  [2, 'texto', 'Esquece, eu resolvo aqui mesmo', 3000, 31, null, null],
  [3, 'texto', 'Reunião remarcada para quinta', 3100, 12, 'Grupo da Turma (exemplo)', null],
  [0, 'texto', 'Te mando o material mais tarde', 9000, 18, null, null]
]

const log = itens.map((it, i) => {
  const p = pessoas[it[0]]
  const apagada = agora - it[3] * MIN
  return {
    id: 'demo' + i, nome: p.nome, num: p.num, grupo: it[5], tipo: it[1],
    texto: it[2], arq: it[6], foto: 'fotos/' + p.num + '.svg',
    enviada: apagada - it[4] * 1000, apagada
  }
})

fs.writeFileSync(base + '/apagadas.json', JSON.stringify(log))
console.log('Dados falsos criados. Para ver o painel de demonstração:')
console.log('  cd demo && PORTA=3001 node ../server.mjs')
console.log('Depois abra http://localhost:3001')
