// Lê o `:items='[...]'` do <MiracleMap> sem executar nada: só aceita lista, objeto,
// texto entre aspas, número, true, false e null. Qualquer outra coisa é erro.
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

// O valor é um atributo HTML: o navegador troca as entidades antes de o Vue ler a expressão.
const decodificar = (texto) =>
  texto.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (tudo, hex, dec, nome) => {
    if (hex || dec) return String.fromCodePoint(parseInt(hex || dec, hex ? 16 : 10))
    return ENTIDADES[nome] ?? tudo
  })

const FICHA =
  /\s*(?:(?<texto>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(?<numero>-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?![\w$.])|(?<nome>[A-Za-z_$][\w$]*)|(?<sinal>[[\]{}:,]))/iy

const ESCAPES = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f' }
const tirarAspas = (bruto) =>
  bruto.slice(1, -1).replace(/\\(?:u([0-9a-f]{4})|(.))/gi, (_, hex, c) =>
    hex ? String.fromCharCode(parseInt(hex, 16)) : (ESCAPES[c] ?? c)
  )

export function lerItens(expressao) {
  const fonte = decodificar(String(expressao))
  const fichas = []
  FICHA.lastIndex = 0
  while (fonte.slice(FICHA.lastIndex).trim()) {
    const inicio = FICHA.lastIndex
    const m = FICHA.exec(fonte)
    if (!m) throw new SyntaxError(`expressão não permitida perto de "${fonte.slice(inicio, inicio + 30).trim()}"`)
    const [tipo, valor] = Object.entries(m.groups).find(([, v]) => v !== undefined)
    fichas.push({ tipo, valor })
  }

  let i = 0
  const eh = (sinal) => fichas[i]?.tipo === 'sinal' && fichas[i].valor === sinal
  const erro = () => new SyntaxError(`expressão não permitida: "${fichas[i]?.valor ?? 'fim do texto'}"`)
  const exigir = (sinal) => {
    if (!eh(sinal)) throw erro()
    i++
  }
  // Itens separados por vírgula até o sinal de fechamento; vírgula final é aceita.
  const ate = (fecha, item) => {
    while (!eh(fecha)) {
      item()
      if (!eh(fecha)) exigir(',')
    }
    i++
  }

  const valor = () => {
    const f = fichas[i]
    if (eh('[')) {
      i++
      const lista = []
      ate(']', () => lista.push(valor()))
      return lista
    }
    if (eh('{')) {
      i++
      const pares = []
      ate('}', () => {
        const chave = fichas[i]
        if (chave?.tipo !== 'nome' && chave?.tipo !== 'texto') throw erro()
        i++
        exigir(':')
        pares.push([chave.tipo === 'texto' ? tirarAspas(chave.valor) : chave.valor, valor()])
      })
      return Object.fromEntries(pares)
    }
    if (f?.tipo === 'texto') { i++; return tirarAspas(f.valor) }
    if (f?.tipo === 'numero') { i++; return Number(f.valor) }
    if (f?.tipo === 'nome' && ['true', 'false', 'null'].includes(f.valor)) { i++; return JSON.parse(f.valor) }
    throw erro()
  }

  const resultado = valor()
  if (i < fichas.length) throw erro()
  if (!Array.isArray(resultado)) throw new SyntaxError('o mapa precisa ser uma lista')
  return resultado
}

// Trecho `:items` da página, ou null quando não há <MiracleMap>.
export const itensDoMapa = (src) => src.match(/<MiracleMap\s+:items='([^']*)'\s*\/>/)?.[1] ?? null
