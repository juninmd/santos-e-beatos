// Narração (Web Speech API) compartilhada entre o botão do topo e o player.
import { reactive } from 'vue'
import { dividirFalas } from './falas.js'

export const narracao = reactive({
  falando: false,
  pausado: false,
  velocidade: 1,
  progresso: 0,
  secao: 'Biografia',
  erro: ''
})

let texto = ''
let atual = null
let secoes = []

const VELOCIDADES = [1, 1.25, 1.5, 2, 0.75]

const suportado = () => typeof window !== 'undefined' && 'speechSynthesis' in window

function coletarTexto() {
  const doc = document.querySelector('main .vp-doc')
  if (!doc) return ''
  secoes = []
  let acumulado = ''
  const blocos = 'h2, p, li, blockquote'
  for (const el of doc.querySelectorAll(blocos)) {
    if (el.closest('.sb-player, .miracle-map-wrapper')) continue
    // <blockquote><p> and <li><p>: the outer block's innerText already has the inner one.
    if (el.parentElement?.closest(blocos)) continue
    if (el.tagName === 'H2') secoes.push({ pos: acumulado.length, nome: el.textContent.replace(/#$/, '').trim() })
    acumulado += el.innerText.trim() + '\n'
  }
  return acumulado
}

function calar() {
  if (atual) atual.cancelado = true
  atual = null
  window.speechSynthesis.cancel()
}

function marcarPosicao(pos) {
  narracao.progresso = texto.length ? pos / texto.length : 0
  const secao = secoes.findLast((s) => s.pos <= pos)
  if (secao) narracao.secao = secao.nome
}

function falar(aPartirDe) {
  calar()
  // Uma leitura = uma sequência de falas. cancel() faz o Chrome avisar a fala antiga depois que a nova começou.
  const leitura = { falas: dividirFalas(texto, aPartirDe), posicao: aPartirDe, cancelado: false }
  atual = leitura
  const proxima = (i) => {
    if (leitura.cancelado) return
    if (i >= leitura.falas.length) {
      Object.assign(narracao, { falando: false, progresso: 1 })
      return
    }
    const { inicio, texto: trecho } = leitura.falas[i]
    const u = new SpeechSynthesisUtterance(trecho)
    u.lang = 'pt-BR'
    u.rate = narracao.velocidade
    // Nem toda voz avisa a cada palavra; o começo de cada fala já move a barra.
    const avancar = (pos) => {
      if (leitura.cancelado) return
      leitura.posicao = pos
      marcarPosicao(pos)
    }
    u.onstart = () => avancar(inicio)
    u.onboundary = (e) => avancar(inicio + e.charIndex)
    u.onend = () => proxima(i + 1)
    u.onerror = () => {
      if (leitura.cancelado) return
      Object.assign(narracao, { falando: false, pausado: false, erro: 'A voz do navegador falhou. Tente de novo.' })
    }
    leitura.fala = u // sem referência, o Chrome pode descartar a fala antes do onend
    window.speechSynthesis.speak(u)
  }
  Object.assign(narracao, { falando: true, pausado: false, erro: '' })
  proxima(0)
}

export function alternarNarracao() {
  if (!suportado()) {
    narracao.erro = 'Este navegador não tem narração por voz.'
    return
  }
  if (narracao.falando && !narracao.pausado) {
    window.speechSynthesis.pause()
    narracao.pausado = true
    return
  }
  if (narracao.pausado) {
    window.speechSynthesis.resume()
    narracao.pausado = false
    return
  }
  texto = coletarTexto()
  if (texto) falar(0)
}

export function trocarVelocidade() {
  narracao.velocidade = VELOCIDADES[(VELOCIDADES.indexOf(narracao.velocidade) + 1) % VELOCIDADES.length]
  if (narracao.falando && atual) falar(atual.posicao)
}

export function pararNarracao() {
  if (suportado()) calar()
  Object.assign(narracao, { falando: false, pausado: false, progresso: 0, secao: 'Biografia', erro: '' })
}
