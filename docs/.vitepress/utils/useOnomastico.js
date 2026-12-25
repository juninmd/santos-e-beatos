// Estado do onomástico no navegador: URL compartilhável, memória local e data de hoje.
import { computed, onMounted, ref, watch } from 'vue'
import { inBrowser } from 'vitepress'
import {
  dataDeHoje,
  diasNoMes,
  formatarData,
  lerDataDaUrl,
  normalizarData,
  proximoDiaComFesta,
  santosDoDia
} from './onomastico.js'

const CHAVE = 'sb:onomastico'

export function useOnomastico(festas) {
  const dia = ref(1)
  const mes = ref(1)
  const pronto = ref(false)
  const copiado = ref(false)
  let timer

  const lerSalvo = () => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null')
      return normalizarData(salvo?.dia, salvo?.mes)
    } catch {
      return null
    }
  }

  const salvar = () => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ dia: dia.value, mes: mes.value }))
    } catch {
      /* armazenamento bloqueado: a escolha vale só para esta aba */
    }
  }

  onMounted(() => {
    const inicial = lerDataDaUrl(location.search) || lerSalvo() || dataDeHoje()
    dia.value = inicial.dia
    mes.value = inicial.mes
    pronto.value = true
  })

  watch([dia, mes], () => {
    const max = diasNoMes(mes.value)
    if (dia.value > max) {
      dia.value = max
      return
    }
    copiado.value = false
    if (!pronto.value || !inBrowser) return
    salvar()
    const params = new URLSearchParams(location.search)
    params.set('dia', String(dia.value))
    params.set('mes', String(mes.value))
    history.replaceState(history.state, '', `${location.pathname}?${params}${location.hash}`)
  })

  const santos = computed(() => (pronto.value ? santosDoDia(festas, dia.value, mes.value) : []))
  const proximo = computed(() => (pronto.value ? proximoDiaComFesta(festas, dia.value, mes.value) : null))
  const hoje = dataDeHoje()
  const eHoje = computed(() => dia.value === hoje.dia && mes.value === hoje.mes)

  const irParaHoje = () => {
    const atual = dataDeHoje()
    dia.value = atual.dia
    mes.value = atual.mes
  }

  const irParaProximo = () => {
    if (!proximo.value) return
    dia.value = proximo.value.dia
    mes.value = proximo.value.mes
  }

  async function compartilhar() {
    const url = location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Onomástico', text: `Santo de ${formatarData(dia.value, mes.value)}`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      copiado.value = true
      clearTimeout(timer)
      timer = setTimeout(() => (copiado.value = false), 2200)
    } catch {
      /* pessoa cancelou o compartilhamento ou o navegador bloqueou a área de transferência */
    }
  }

  return {
    dia, mes, pronto, copiado, santos, proximo, eHoje,
    irParaHoje, irParaProximo, compartilhar
  }
}
