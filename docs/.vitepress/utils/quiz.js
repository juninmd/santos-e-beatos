// Quiz litúrgico: perguntas geradas dos dados do acervo com sorteio determinístico.
import { formatarData } from './onomastico.js'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI']

export const seculoRomano = (n) => (Number.isInteger(n) && n >= 1 && n <= 21 ? ROMANOS[n - 1] : '')

const festaDe = (texto) => {
  const m = String(texto || '').toLowerCase().match(/(\d{1,2})º?\s+de\s+([a-zç]+)/)
  const mes = m ? MESES.indexOf(m[2]) : -1
  const dia = m ? Number(m[1]) : 0
  return mes < 0 || dia < 1 || dia > 31 ? null : { dia, mes: mes + 1 }
}

const TEMA = {
  brasil: { pergunta: 'Qual destes nasceu ou viveu no Brasil?', frase: (t) => `${t} tem raízes no Brasil.` },
  martir: { pergunta: 'Qual destes entregou a vida como mártir?', frase: (t) => `${t} foi martirizado por causa da fé.` },
  jovem: { pergunta: 'Qual destes viveu menos de 30 anos?', frase: (t) => `${t} faleceu antes dos 30 anos.` },
  doutor: { pergunta: 'Qual destes é Doutor da Igreja?', frase: (t) => `${t} é reconhecido como Doutor da Igreja.` }
}

export const normalizarSemente = (valor) => {
  const n = typeof valor === 'number' ? valor : Number.parseInt(String(valor ?? ''), 10)
  return Number.isFinite(n) ? Math.abs(Math.trunc(n)) >>> 0 : 1
}

export const lerSementeDaUrl = (busca = '') => {
  const bruto = new URLSearchParams(String(busca || '').replace(/^\?/, '')).get('semente')
  if (!bruto || !/^\d{1,10}$/.test(bruto)) return null
  const n = Number(bruto)
  return Number.isSafeInteger(n) && n <= 0xffffffff ? n : null
}

export const criarRng = (semente) => {
  let estado = normalizarSemente(semente)
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const embaralhar = (lista, rng = Math.random) => {
  const saida = Array.isArray(lista) ? [...lista] : []
  for (let i = saida.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[saida[i], saida[j]] = [saida[j], saida[i]]
  }
  return saida
}

const opcoes = (correta, candidatos, rng) => {
  const vistos = new Set([correta])
  const distratores = []
  for (const c of embaralhar(candidatos, rng)) {
    if (distratores.length === 3) break
    if (typeof c !== 'string' || !c || vistos.has(c)) continue
    vistos.add(c)
    distratores.push(c)
  }
  if (distratores.length < 3) return null
  const alternativas = embaralhar([correta, ...distratores], rng)
  return { alternativas, correta: alternativas.indexOf(correta) }
}

const questaoSeculo = (s, base, rng) => {
  const n = Number(s.century)
  const romano = seculoRomano(n)
  if (!romano) return null
  const outros = base.map((x) => Number(x.century)).filter((c) => seculoRomano(c) && c !== n)
  const todos = [...outros, ...Array.from({ length: 21 }, (_, i) => i + 1).filter((c) => c !== n)]
  const op = opcoes(`século ${romano}`, todos.map((c) => `século ${seculoRomano(c)}`), rng)
  if (!op) return null
  return { id: `seculo:${s.url}`, tipo: 'seculo', pergunta: `Em que século viveu ${s.title}?`, ...op,
    explicacao: `${s.title} viveu no século ${romano}.`, santo: { title: s.title, url: s.url } }
}

const questaoFesta = (s, base, rng) => {
  const festa = festaDe(s.feastDay)
  const correta = festa ? formatarData(festa.dia, festa.mes) : ''
  if (!correta) return null
  const datas = base.map((x) => festaDe(x.feastDay)).filter(Boolean).map((f) => formatarData(f.dia, f.mes))
  const op = opcoes(correta, datas, rng)
  if (!op) return null
  return { id: `festa:${s.url}`, tipo: 'festa', pergunta: `Em que data é celebrada a festa de ${s.title}?`, ...op,
    explicacao: `A festa litúrgica de ${s.title} é em ${String(s.feastDay || correta).trim()}.`,
    santo: { title: s.title, url: s.url } }
}

const questaoTipo = (s, base, rng) => {
  if (s.type !== 'santo' && s.type !== 'beato') return null
  const eSanto = s.type === 'santo'
  const opostos = base.filter((x) => x.type === (eSanto ? 'beato' : 'santo'))
  const op = opcoes(s.title, opostos.map((x) => x.title), rng)
  if (!op) return null
  const pergunta = eSanto ? 'Qual destes já foi canonizado pela Igreja?' : 'Qual destes é um beato ou venerável?'
  const explicacao = eSanto
    ? `${s.title} consta no acervo entre os santos canonizados.`
    : `${s.title} consta no acervo entre os beatos e veneráveis.`
  return { id: `tipo:${s.url}`, tipo: 'tipo', pergunta, ...op, explicacao,
    santo: { title: s.title, url: s.url } }
}

const questaoTema = (s, base, rng) => {
  const tags = Array.isArray(s.tags) ? s.tags.filter((t) => TEMA[t]) : []
  if (!tags.length) return null
  const tag = tags[Math.floor(rng() * tags.length)]
  const semTag = base.filter((x) => !(Array.isArray(x.tags) && x.tags.includes(tag)))
  const op = opcoes(s.title, semTag.map((x) => x.title), rng)
  if (!op) return null
  return { id: `tema:${tag}:${s.url}`, tipo: 'tema', pergunta: TEMA[tag].pergunta, ...op,
    explicacao: TEMA[tag].frase(s.title), santo: { title: s.title, url: s.url } }
}

const CONSTRUTORES = { seculo: questaoSeculo, festa: questaoFesta, tipo: questaoTipo, tema: questaoTema }
const CICLO = ['seculo', 'festa', 'tipo', 'tema']
const valido = (s) =>
  s && typeof s.title === 'string' && s.title.trim() && typeof s.url === 'string' && s.url.trim()

export const gerarPerguntas = (acervo, { total = 8, semente = 1 } = {}) => {
  const base = (Array.isArray(acervo) ? acervo : []).filter(valido)
  const quantidade = Math.max(0, Math.floor(Number(total) || 0))
  if (base.length < 4 || quantidade === 0) return []
  const rng = criarRng(semente)
  const perguntas = []
  const ids = new Set()
  const usados = new Set()
  const ordem = embaralhar(base, rng)
  for (let i = 0; i < quantidade; i++) {
    const pref = CICLO[i % CICLO.length]
    const tipos = [pref, ...CICLO.filter((t) => t !== pref)]
    let criada = null
    for (const tipo of tipos) {
      const candidatos = [...ordem.filter((s) => !usados.has(s.url)), ...ordem.filter((s) => usados.has(s.url))]
      for (const s of candidatos) {
        const q = CONSTRUTORES[tipo](s, base, rng)
        if (q && !ids.has(q.id)) { criada = q; break }
      }
      if (criada) break
    }
    if (!criada) break
    ids.add(criada.id)
    usados.add(criada.santo.url)
    perguntas.push(criada)
  }
  return perguntas
}
