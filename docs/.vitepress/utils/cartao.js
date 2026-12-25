// Santinho devocional em PNG: dados puros, nome do arquivo e quebra de texto no canvas.
export const LARGURA = 1080
export const ALTURA = 1350
export const ASSINATURA = 'juninmd.github.io/santos-e-beatos'

// Lê `?santo=/santos/x/` e só aceita um endereço que exista no acervo.
export const lerSantoDaUrl = (busca, acervo) => {
  const alvo = new URLSearchParams(String(busca || '').replace(/^\?/, '')).get('santo')
  if (!alvo || !Array.isArray(acervo)) return null
  return acervo.find((santo) => santo && santo.url === alvo) || null
}

export const urlDoSantinho = (santo) => `?santo=${encodeURIComponent(String(santo?.url || ''))}`

const semAcento = (valor) =>
  String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const slug = (valor) =>
  semAcento(valor).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// O nome sai do endereço (único) e não do título, que pode se repetir no acervo.
export const nomeArquivo = (santo) => {
  const doEndereco = String(santo?.url || '').split('/').filter(Boolean).pop()
  const base = slug(doEndereco) || slug(santo?.title) || 'santo'
  return `santinho-${base.slice(0, 70)}.png`
}

export const dadosDoSantinho = (santo, { tipo = '', seculo = '' } = {}) => ({
  titulo: String(santo?.title || 'Santo').trim(),
  citacao: String(santo?.quote || '').trim(),
  festa: String(santo?.feastDay || '').trim(),
  tipo: String(tipo || '').trim(),
  seculo: String(seculo || '').trim(),
  assinatura: ASSINATURA
})

const cortar = (linha, medir, larguraMax) => {
  let corte = String(linha).trimEnd()
  while (corte && medir(`${corte}…`) > larguraMax) corte = corte.slice(0, -1).trimEnd()
  return corte ? `${corte}…` : '…'
}

// Quebra por palavras usando a medida real da fonte; a última linha termina em reticências.
export const quebrarTexto = (texto, medir, larguraMax, maxLinhas = 3) => {
  const palavras = String(texto || '').trim().split(/\s+/).filter(Boolean)
  if (!palavras.length || maxLinhas < 1) return []
  const medirFonte = typeof medir === 'function' ? medir : () => 0
  const linhas = []
  let atual = ''

  for (const palavra of palavras) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra
    if (medirFonte(tentativa) <= larguraMax) {
      atual = tentativa
      continue
    }
    if (atual) {
      if (linhas.length + 1 >= maxLinhas) return [...linhas, cortar(`${atual} ${palavra}`, medirFonte, larguraMax)]
      linhas.push(atual)
      atual = ''
    }
    if (medirFonte(palavra) > larguraMax) {
      if (linhas.length + 1 >= maxLinhas) return [...linhas, cortar(palavra, medirFonte, larguraMax)]
      linhas.push(cortar(palavra, medirFonte, larguraMax))
      continue
    }
    atual = palavra
  }
  if (atual) linhas.push(atual)
  return linhas.slice(0, maxLinhas)
}
