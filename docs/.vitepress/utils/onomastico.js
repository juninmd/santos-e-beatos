// Descoberta do onomástico: quais festas do acervo caem num dia do ano.

// Fevereiro aceita 29 porque a data representa um dia do calendário litúrgico, não um ano específico.
const DIAS_POR_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

const inteiro = (valor) => {
  if (typeof valor === 'number') return Number.isInteger(valor) ? valor : NaN
  if (typeof valor !== 'string' || !/^\d{1,2}$/.test(valor.trim())) return NaN
  return Number(valor.trim())
}

export const diasNoMes = (mes) => {
  const m = inteiro(mes)
  return m >= 1 && m <= 12 ? DIAS_POR_MES[m - 1] : 0
}

export const dataValida = (dia, mes) => {
  const d = inteiro(dia)
  const m = inteiro(mes)
  return Number.isInteger(d) && Number.isInteger(m) &&
    m >= 1 && m <= 12 && d >= 1 && d <= DIAS_POR_MES[m - 1]
}

export const normalizarData = (dia, mes) => {
  if (!dataValida(dia, mes)) return null
  return { dia: inteiro(dia), mes: inteiro(mes) }
}

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })

export const formatarData = (dia, mes) => {
  const data = normalizarData(dia, mes)
  return data ? formatoData.format(new Date(2024, data.mes - 1, data.dia)) : ''
}

export const dataDeHoje = (agora = new Date()) => ({
  dia: agora.getDate(),
  mes: agora.getMonth() + 1
})

export const lerDataDaUrl = (busca = '') => {
  const params = new URLSearchParams(String(busca || '').replace(/^\?/, ''))
  if (!params.has('dia') || !params.has('mes')) return null
  return normalizarData(params.get('dia'), params.get('mes'))
}

// `festas` traz { santo, dia, mes } (mês de 1 a 12), já extraído de feastDay.
export const santosDoDia = (festas, dia, mes) => {
  const data = normalizarData(dia, mes)
  if (!data || !Array.isArray(festas)) return []
  return festas
    .filter((festa) => festa?.dia === data.dia && festa?.mes === data.mes && festa.santo)
    .map((festa) => festa.santo)
}

// Cada mês tem um deslocamento fixo num ano litúrgico de 366 dias (fevereiro com 29).
const ORDENS = DIAS_POR_MES.reduce((lista, dias) => {
  const inicio = lista.length ? lista[lista.length - 1] + DIAS_POR_MES[lista.length - 1] : 0
  lista.push(inicio)
  return lista
}, [])

const diaDoAno = (dia, mes) => ORDENS[mes - 1] + dia - 1

const dataDoDiaDoAno = (ordem) => {
  let mes = 12
  while (mes > 1 && ordem < ORDENS[mes - 1]) mes -= 1
  return { dia: ordem - ORDENS[mes - 1] + 1, mes }
}

export const proximoDiaComFesta = (festas, dia, mes) => {
  const origem = normalizarData(dia, mes)
  if (!origem || !Array.isArray(festas)) return null
  const inicio = diaDoAno(origem.dia, origem.mes)
  let melhor = null
  for (const festa of festas) {
    const data = normalizarData(festa?.dia, festa?.mes)
    if (!data) continue
    const alvo = diaDoAno(data.dia, data.mes)
    const distancia = (alvo - inicio + 366) % 366
    if (!melhor || distancia < melhor.distancia) {
      melhor = { ...data, distancia }
    }
  }
  return melhor
}
