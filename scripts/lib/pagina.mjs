// Regras de estrutura de uma página de santo ou beato. Função pura: recebe o texto
// da página e devolve a lista de problemas, sem executar nada do conteúdo.
import { itensDoMapa, lerItens } from '../../docs/.vitepress/utils/pinos.js'

const CAMPOS = ['Nascimento', 'Morte', 'Festa Litúrgica']
const SECOES = ['Biografia', 'Cidades por onde passou', 'Impacto Hoje']
const TIPOS = ['nascimento', 'morte', 'milagre', 'tumulo', 'vida']

function verificarMapa(src) {
  const problemas = []
  const expressao = itensDoMapa(src)
  if (expressao === null) {
    return [/<MiracleMap\b/.test(src) ? 'mapa inválido: use &#39; no lugar de apóstrofo dentro de :items' : 'sem <MiracleMap>']
  }

  let pinos
  try {
    pinos = lerItens(expressao)
  } catch (err) {
    return [`mapa inválido: ${err.message}`]
  }
  if (!pinos.length) problemas.push('mapa sem marcadores')
  for (const pino of pinos) {
    if (!Number.isFinite(pino?.lat) || pino.lat < -90 || pino.lat > 90) problemas.push(`latitude inválida em "${pino?.title}"`)
    if (!Number.isFinite(pino?.lng) || pino.lng < -180 || pino.lng > 180) problemas.push(`longitude inválida em "${pino?.title}"`)
    // (0, 0) fica no meio do Atlântico: só vale quando o próprio marcador diz que o lugar é desconhecido.
    if (pino?.lat === 0 && pino.lng === 0 && !/desconhecid/i.test(pino.title)) problemas.push(`coordenada 0, 0 em "${pino.title}"`)
    if (!pino?.title) problemas.push('marcador sem título')
    if (!TIPOS.includes(pino?.type)) problemas.push(`tipo de marcador desconhecido: ${pino?.type}`)
  }
  const tipos = new Set(pinos.map((x) => x?.type))
  if (!tipos.has('nascimento') && !/desconhecid/i.test(src)) problemas.push('mapa sem marcador de nascimento')
  if (!tipos.has('morte')) problemas.push('mapa sem marcador de morte')
  return problemas
}

// `existeImagem(caminho)` responde se o arquivo existe na pasta da página.
export function verificarPagina(texto, existeImagem) {
  const src = texto.replace(/\r\n/g, '\n')
  const problemas = []

  if (!/^---\ntitle: .+\ndescription: .+\n---/m.test(src)) problemas.push('frontmatter incompleto')
  if (!/^#\s+\S/m.test(src)) problemas.push('sem título H1')
  if (!/^>\s+\S/m.test(src)) problemas.push('sem citação')
  if (!/<TextToSpeech\s*\/>/.test(src)) problemas.push('sem <TextToSpeech />')

  const img = src.match(/!\[[^\]]*\]\(([^)\s]+)/)
  if (!img) problemas.push('sem imagem')
  else if (/^https?:/.test(img[1])) problemas.push(`imagem externa: ${img[1]}`)
  else if (!existeImagem(img[1].replace(/^\.\//, ''))) problemas.push(`imagem inexistente: ${img[1]}`)
  else if (!/^(\.\/)?imagens\/[^/]+$/.test(img[1])) problemas.push(`imagem fora de imagens/: ${img[1]}`)

  for (const campo of CAMPOS) {
    if (!new RegExp(`^- \\*\\*${campo}:\\*\\*\\s*\\S`, 'm').test(src)) problemas.push(`sem campo ${campo}`)
  }
  if (!/^- \*\*(Canonização|Beatificação):\*\*\s*\S/m.test(src)) problemas.push('sem Canonização/Beatificação')
  for (const secao of SECOES) {
    if (!new RegExp(`^##\\s+${secao}\\s*$`, 'm').test(src)) problemas.push(`sem seção "${secao}"`)
  }
  // Mártires costumam ter "Martírio" no lugar de "Milagres" — ambos servem.
  if (!/^##\s+.*(Milagre|M[áa]rtir|Mart[íi]rio|Beatifica[çc][ãa]o|Canoniza[çc][ãa]o)/m.test(src)) {
    problemas.push('sem seção de milagres ou martírio')
  }
  return [...problemas, ...verificarMapa(src)]
}

// A mesma pasta em santos/ e beatos/ é a mesma pessoa cadastrada duas vezes.
export const slugsRepetidos = (paginas) => {
  const beatos = new Set(paginas.filter((p) => p.tipo === 'beatos').map((p) => p.slug))
  return paginas.filter((p) => p.tipo === 'santos' && beatos.has(p.slug)).map((p) => p.slug)
}
