// Divide a narração em falas curtas. Vozes on-line do Chrome param sozinhas por volta de 15 segundos,
// sem avisar, quando a fala é longa; em trechos, cada uma termina antes disso.
export const TAMANHO_MAXIMO = 200

// Corta no fim de frase; frase longa demais, na vírgula ou no espaço mais próximo do limite.
const pontoDeCorte = (trecho) => {
  for (const padrao of [/[.!?…:;]["”»')]*\s+/g, /,\s+/g, /\s+/g]) {
    let corte = 0
    for (const m of trecho.matchAll(padrao)) corte = m.index + m[0].length
    if (corte) return corte
  }
  return trecho.length
}

// → [{ inicio, texto }], onde inicio é a posição da fala no texto completo.
export function dividirFalas(texto, aPartirDe = 0) {
  const falas = []
  let pos = aPartirDe
  while (pos < texto.length) {
    const quebra = texto.indexOf('\n', pos)
    const fimDoBloco = quebra < 0 ? texto.length : quebra + 1
    const cabe = fimDoBloco - pos <= TAMANHO_MAXIMO
    const fim = cabe ? fimDoBloco : pos + pontoDeCorte(texto.slice(pos, pos + TAMANHO_MAXIMO))
    if (texto.slice(pos, fim).trim()) falas.push({ inicio: pos, texto: texto.slice(pos, fim) })
    pos = fim
  }
  return falas
}
