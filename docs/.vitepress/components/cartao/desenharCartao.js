// Desenho do santinho em um canvas 1080 × 1350, sem dependências externas.
import { ALTURA, ASSINATURA, LARGURA, quebrarTexto } from '../../utils/cartao.js'

const OURO = '#e9c46a'
const OURO_CLARO = '#f6dfa0'
const TINTA = '#f4eedc'

const contorno = (ctx, x, y, w, h, r) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

const inicialDe = (titulo) =>
  (String(titulo || '').replace(/^(São|Santa|Santo|Beato|Beata|Venerável)\s+/i, '').match(/\p{L}/u) || [''])[0].toUpperCase()

export function desenharCartao(ctx, cartao, imagem, { largura = LARGURA, altura = ALTURA } = {}) {
  const centro = largura / 2
  const medir = (texto) => ctx.measureText(String(texto)).width
  ctx.save()
  ctx.clearRect(0, 0, largura, altura)

  const fundo = ctx.createLinearGradient(0, 0, 0, altura)
  fundo.addColorStop(0, '#0b0a1a')
  fundo.addColorStop(0.58, '#17132e')
  fundo.addColorStop(1, '#2c1226')
  ctx.fillStyle = fundo
  ctx.fillRect(0, 0, largura, altura)

  const brilho = ctx.createRadialGradient(largura * 0.72, altura * 0.12, 10, largura * 0.72, altura * 0.12, largura * 0.66)
  brilho.addColorStop(0, 'rgba(233, 196, 106, 0.24)')
  brilho.addColorStop(1, 'rgba(233, 196, 106, 0)')
  ctx.fillStyle = brilho
  ctx.fillRect(0, 0, largura, altura)

  ctx.strokeStyle = 'rgba(233, 196, 106, 0.6)'
  ctx.lineWidth = 3
  contorno(ctx, 36, 36, largura - 72, altura - 72, 44)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(233, 196, 106, 0.22)'
  ctx.lineWidth = 2
  contorno(ctx, 54, 54, largura - 108, altura - 108, 34)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 22px Cinzel, Georgia, serif'
  ctx.fillStyle = OURO
  ctx.fillText('S A N T O S   &   B E A T O S', centro, 108)
  const etiqueta = [cartao.tipo.toUpperCase(), cartao.seculo ? `SÉCULO ${cartao.seculo.toUpperCase()}` : '']
    .filter(Boolean).join('  ·  ')
  if (etiqueta) {
    ctx.font = '600 24px Cinzel, Georgia, serif'
    ctx.fillStyle = OURO_CLARO
    ctx.fillText(etiqueta, centro, 180)
  }

  const cy = 425
  const raio = 195
  const halo = ctx.createRadialGradient(centro, cy, raio * 0.7, centro, cy, raio * 1.3)
  halo.addColorStop(0, 'rgba(233, 196, 106, 0.3)')
  halo.addColorStop(1, 'rgba(233, 196, 106, 0)')
  ctx.beginPath()
  ctx.arc(centro, cy, raio * 1.3, 0, Math.PI * 2)
  ctx.fillStyle = halo
  ctx.fill()

  ctx.save()
  ctx.beginPath()
  ctx.arc(centro, cy, raio, 0, Math.PI * 2)
  ctx.clip()
  const lw = imagem?.naturalWidth || imagem?.width
  const lh = imagem?.naturalHeight || imagem?.height
  if (imagem && lw && lh && typeof ctx.drawImage === 'function') {
    const escala = Math.max((raio * 2) / lw, (raio * 2) / lh)
    const w = lw * escala
    const h = lh * escala
    ctx.drawImage(imagem, centro - w / 2, cy - h / 2, w, h)
  } else {
    const retrato = ctx.createLinearGradient(centro - raio, cy - raio, centro + raio, cy + raio)
    retrato.addColorStop(0, '#3a5bc7')
    retrato.addColorStop(1, '#9b2c4e')
    ctx.fillStyle = retrato
    ctx.fillRect(centro - raio, cy - raio, raio * 2, raio * 2)
    ctx.font = '700 150px "Cormorant Garamond", Georgia, serif'
    ctx.fillStyle = OURO_CLARO
    ctx.fillText(inicialDe(cartao.titulo), centro, cy + 6)
  }
  ctx.restore()
  ctx.beginPath()
  ctx.arc(centro, cy, raio, 0, Math.PI * 2)
  ctx.strokeStyle = OURO
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.font = '600 74px "Cormorant Garamond", Georgia, serif'
  ctx.fillStyle = TINTA
  const linhasTitulo = quebrarTexto(cartao.titulo, medir, largura - 220, 2)
  let y = 720
  for (const linha of linhasTitulo) {
    ctx.fillText(linha, centro, y)
    y += 80
  }

  const divisor = y - 30
  ctx.strokeStyle = 'rgba(233, 196, 106, 0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(centro - 48, divisor)
  ctx.lineTo(centro + 48, divisor)
  ctx.stroke()

  if (cartao.citacao) {
    ctx.font = 'italic 500 39px "Cormorant Garamond", Georgia, serif'
    ctx.fillStyle = OURO_CLARO
    let qy = divisor + 64
    for (const linha of quebrarTexto(`“${cartao.citacao}”`, medir, largura - 260, 3)) {
      ctx.fillText(linha, centro, qy)
      qy += 52
    }
  }

  if (cartao.festa) {
    ctx.font = '600 26px Cinzel, Georgia, serif'
    ctx.fillStyle = OURO
    ctx.fillText(`FESTA LITÚRGICA · ${cartao.festa.toUpperCase()}`, centro, 1180)
  }
  ctx.font = '500 22px Inter, Arial, sans-serif'
  ctx.fillStyle = 'rgba(244, 238, 220, 0.62)'
  ctx.fillText(cartao.assinatura || ASSINATURA, centro, 1258)
  ctx.restore()
}
