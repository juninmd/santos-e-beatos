// Progresso de leitura: funções puras + estado local do visitante.
import { onMounted, ref, watch } from 'vue'

const CHAVE = 'sb:lidas'

export const normalizarLidas = (valor) => {
  if (!Array.isArray(valor)) return []
  const vistos = new Set()
  const saida = []
  for (const item of valor) {
    if (typeof item !== 'string' || !item || vistos.has(item)) continue
    vistos.add(item)
    saida.push(item)
  }
  return saida
}

export const alternarLida = (lidas, url) => {
  const atuais = normalizarLidas(lidas)
  if (typeof url !== 'string' || !url) return atuais
  return atuais.includes(url) ? atuais.filter((u) => u !== url) : [...atuais, url]
}

export const resumoProgresso = (acervo, lidas) => {
  const lista = Array.isArray(acervo) ? acervo : []
  const urls = new Set(lista.map((s) => s.url))
  const lidasValidas = normalizarLidas(lidas).filter((u) => urls.has(u))
  const contagem = (tipo) => {
    const itens = lista.filter((s) => s.type === tipo)
    return { lidas: itens.filter((s) => lidasValidas.includes(s.url)).length, total: itens.length }
  }
  const total = lista.length
  const lidasCount = lidasValidas.length
  return {
    total,
    lidas: lidasCount,
    restantes: total - lidasCount,
    percentual: total ? Math.round((lidasCount / total) * 100) : 0,
    porTipo: { santo: contagem('santo'), beato: contagem('beato') }
  }
}

export const ultimasLidas = (acervo, lidas) => {
  const porUrl = new Map((acervo || []).map((s) => [s.url, s]))
  return normalizarLidas(lidas).reverse().map((u) => porUrl.get(u)).filter(Boolean)
}

export const sugestoesLeitura = (acervo, lidas, limite = 4) => {
  const lista = Array.isArray(acervo) ? acervo : []
  const lidasSet = new Set(normalizarLidas(lidas))
  const restantes = lista.filter((s) => !lidasSet.has(s.url))
  if (!restantes.length || limite <= 0) return []
  if (restantes.length <= limite) return restantes
  if (limite === 1) return [restantes[0]]
  return Array.from({ length: limite }, (_, i) =>
    restantes[Math.round((i * (restantes.length - 1)) / (limite - 1))]
  )
}

const ler = () => {
  if (typeof window === 'undefined') return []
  try {
    const valor = window.localStorage.getItem(CHAVE)
    return valor ? JSON.parse(valor) : []
  } catch {
    return []
  }
}

const gravar = (valor) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(valor))
  } catch {
    // Modo privado ou armazenamento bloqueado: o progresso vale só para a aba.
  }
}

const lidas = ref([])
let carregado = false

export function useCaminho() {
  // Só lê o localStorage depois da hidratação para não divergir do HTML do servidor.
  onMounted(() => {
    if (carregado) return
    carregado = true
    lidas.value = normalizarLidas(ler())
    watch(lidas, (v) => gravar(v), { deep: true })
  })
  const eLida = (url) => lidas.value.includes(url)
  const alternar = (url) => { lidas.value = alternarLida(lidas.value, url) }
  const limpar = () => { lidas.value = [] }
  return { lidas, eLida, alternar, limpar }
}
