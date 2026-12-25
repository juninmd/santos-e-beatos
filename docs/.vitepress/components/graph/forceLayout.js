// Layout por forças (repulsão entre nós + atração pelas arestas), sem dependências.
// Calculado uma vez no cliente; a semente fixa deixa o desenho estável entre visitas.
export const W = 1600
export const H = 1200

function aleatorio(semente) {
  let s = semente
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function calcularLayout(nos, arestas) {
  const rnd = aleatorio(42)
  const n = nos.length
  // Vetores numéricos no lugar de objetos por id: mesmo desenho, sem travar a página ao abrir.
  const x = new Float64Array(n), y = new Float64Array(n)
  const dispX = new Float64Array(n), dispY = new Float64Array(n)
  for (let i = 0; i < n; i++) { x[i] = W / 2 + (rnd() - 0.5) * W; y[i] = H / 2 + (rnd() - 0.5) * H }
  const indice = new Map(nos.map((no, i) => [no.id, i]))
  const pares = arestas.map((e) => [indice.get(e.source), indice.get(e.target)]).filter(([a, b]) => a !== undefined && b !== undefined)

  for (let it = 0; it < 150; it++) {
    dispX.fill(0); dispY.fill(0)
    for (let i = 0; i < n; i++) {
      const xi = x[i], yi = y[i]
      for (let j = i + 1; j < n; j++) {
        const dx = xi - x[j], dy = yi - y[j]
        const d2 = dx * dx + dy * dy || 0.01
        if (d2 > 90000) continue // pares distantes não mudam o resultado visível
        const forca = 1800 / (d2 * Math.sqrt(d2))
        dispX[i] += dx * forca; dispY[i] += dy * forca
        dispX[j] -= dx * forca; dispY[j] -= dy * forca
      }
    }
    for (const [a, b] of pares) {
      const fx = (x[a] - x[b]) * 0.01, fy = (y[a] - y[b]) * 0.01
      dispX[a] -= fx; dispY[a] -= fy
      dispX[b] += fx; dispY[b] += fy
    }
    // Puxão leve para o centro: nós isolados não fogem do quadro.
    for (let i = 0; i < n; i++) {
      x[i] += Math.max(-30, Math.min(30, dispX[i] + (W / 2 - x[i]) * 0.002))
      y[i] += Math.max(-30, Math.min(30, dispY[i] + (H / 2 - y[i]) * 0.002))
    }
  }
  return Object.fromEntries(nos.map((no, i) => [no.id, { x: x[i], y: y[i] }]))
}

// Zoom em torno de um ponto, entre 1/8 e 1,5 vez o quadro inteiro: fora disso o desenho some da tela.
export function aplicarZoom(view, ponto, fator) {
  const w = Math.max(W / 8, Math.min(W * 1.5, view.w * fator))
  const k = w / view.w
  return { x: ponto.x - (ponto.x - view.x) * k, y: ponto.y - (ponto.y - view.y) * k, w, h: view.h * k }
}

export function vizinhos(arestas, id) {
  const lista = []
  for (const e of arestas) {
    if (e.source === id) lista.push({ id: e.target, rel: 'cita' })
    else if (e.target === id) lista.push({ id: e.source, rel: 'citado por' })
  }
  return lista
}
