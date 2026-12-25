// Menções entre biografias: alimenta a constelação e os "Laços" de cada página.

// Remove títulos honoríficos para sobrar só o "nome" usado nas menções cruzadas.
export const semTitulo = (titulo) =>
  String(titulo || '')
    .replace(/^(São|Santa|Santo|Beato|Beata|Venerável)\s+/i, '')
    .trim()

const TRATAMENTO = /(?<!\p{L})(?:São|Santo|Santa|Beato|Beata|[Aa]póstolo)\s+$/u
// "Papa Bento", "Frei Jerônimo", "Irmã Marta": outra pessoa com o mesmo prenome.
const OUTRO_TITULO = /\p{Lu}[\p{L}.]*\s+$/u
// "São Nicolau de Tolentino", "Santo André Kim", "Filipe II": também são outras pessoas.
const SOBRENOME = /^\s+(?:d[eao]s?\s+)?\p{Lu}/u
// A cidade e o estado de São Paulo aparecem em muitas biografias brasileiras.
const CIDADE = /(?:em|para|cidade de|bairro de|estado de)\s+São Paulo|São Paulo\s*(?:,\s*(?:SP|Brasil)|\((?:SP|Brasil)\)|\))/iu

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const contem = (nome, palavra) => nome.split(/\s+/).includes(palavra)

// Nome de uma palavra só ("Paulo", "José") é comum demais para valer em qualquer contexto.
function ePessoa(palavra, pagina, inicio) {
  if (/\s/.test(palavra)) return true
  if (!/^\p{Lu}/u.test(palavra)) return false // "peregrino", "marta"
  if (contem(pagina.nome, palavra)) return false // em São Filipe Néri, "Filipe" é o próprio
  const antes = pagina.texto.slice(Math.max(0, inicio - 24), inicio)
  const depois = pagina.texto.slice(inicio + palavra.length, inicio + palavra.length + 12)
  if (SOBRENOME.test(depois)) return false
  if (!TRATAMENTO.test(antes)) return !OUTRO_TITULO.test(antes)
  return palavra !== 'Paulo' || !CIDADE.test(pagina.texto)
}

// Recebe [{ id, nome, texto }] e devolve [{ source, target }]: A -> B se a biografia de A cita B.
// Nomes com menos de 4 caracteres são ignorados para evitar falsos positivos (ex.: "Ana").
export function construirArestas(paginas) {
  const porNome = new Map()
  for (const { id, nome } of paginas) {
    const chave = nome.toLowerCase()
    if (nome.length >= 4) porNome.set(chave, [...(porNome.get(chave) || []), id])
  }
  if (!porNome.size) return []

  // Do maior para o menor: "João Paulo II" é uma menção só, e não também a "Paulo".
  // \b não serve de fronteira: para o JavaScript, "é" e "Á" não são letras de palavra.
  const nomes = [...porNome.keys()].sort((a, b) => b.length - a.length).map(escapar)
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${nomes.join('|')})(?![\\p{L}\\p{N}_])`, 'giu')

  return paginas.flatMap((pagina) => {
    const alvos = new Set()
    for (const m of pagina.texto.matchAll(re)) {
      if (ePessoa(m[0], pagina, m.index)) for (const id of porNome.get(m[0].toLowerCase())) alvos.add(id)
    }
    alvos.delete(pagina.id)
    return [...alvos].map((target) => ({ source: pagina.id, target }))
  })
}
