import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  alternarLida,
  normalizarLidas,
  resumoProgresso,
  sugestoesLeitura,
  ultimasLidas
} from '../docs/.vitepress/utils/caminho.js'
import {
  dataDeHoje,
  dataValida,
  diasNoMes,
  formatarData,
  lerDataDaUrl,
  normalizarData,
  proximoDiaComFesta,
  santosDoDia
} from '../docs/.vitepress/utils/onomastico.js'

const acervo = [
  { url: '/santos/a/', type: 'santo' },
  { url: '/santos/b/', type: 'santo' },
  { url: '/beatos/c/', type: 'beato' },
  { url: '/beatos/d/', type: 'beato' }
]

test('normaliza lidas: ignora valor inválido, vazio, repetido e não textual', () => {
  assert.deepEqual(normalizarLidas(null), [])
  assert.deepEqual(normalizarLidas('x'), [])
  assert.deepEqual(normalizarLidas(['/a', '', 3, null, '/a', '/b']), ['/a', '/b'])
})

test('alterna leitura sem mutar a lista e remove ao repetir', () => {
  const inicial = ['/a']
  const marcada = alternarLida(inicial, '/b')
  assert.deepEqual(marcada, ['/a', '/b'])
  assert.deepEqual(inicial, ['/a'])
  assert.deepEqual(alternarLida(marcada, '/a'), ['/b'])
  assert.deepEqual(alternarLida(['/a', '/a'], '/b'), ['/a', '/b'])
  assert.deepEqual(alternarLida(['/a'], ''), ['/a'])
})

test('resume progresso ignorando URLs fora do acervo e separa santos e beatos', () => {
  const resumo = resumoProgresso(acervo, ['/santos/a/', '/beatos/c/', '/inexistente/'])
  assert.deepEqual(resumo, {
    total: 4,
    lidas: 2,
    restantes: 2,
    percentual: 50,
    porTipo: {
      santo: { lidas: 1, total: 2 },
      beato: { lidas: 1, total: 2 }
    }
  })
  assert.equal(resumoProgresso([], ['/a']).percentual, 0)
  assert.equal(resumoProgresso(acervo, []).percentual, 0)
})

test('lista últimas lidas em ordem reversa, sem duplicatas ou URLs desconhecidas', () => {
  const ultimas = ultimasLidas(acervo, ['/santos/a/', '/beatos/c/', '/santos/a/', '/sumiu/'])
  assert.deepEqual(ultimas.map((s) => s.url), ['/beatos/c/', '/santos/a/'])
})

test('sugere leituras ainda não lidas de forma determinística', () => {
  assert.deepEqual(sugestoesLeitura(acervo, ['/santos/a/'], 2).map((s) => s.url), ['/santos/b/', '/beatos/d/'])
  assert.deepEqual(sugestoesLeitura(acervo, [], 10).map((s) => s.url), ['/santos/a/', '/santos/b/', '/beatos/c/', '/beatos/d/'])
  assert.deepEqual(sugestoesLeitura(acervo, acervo.map((s) => s.url), 4), [])
  assert.deepEqual(sugestoesLeitura(acervo, [], 0), [])
})

const festas = [
  { santo: { title: 'Santa Ana' }, dia: 10, mes: 1 },
  { santo: { title: 'São José' }, dia: 15, mes: 3 },
  { santo: { title: 'São Romão' }, dia: 29, mes: 2 },
  { santo: { title: 'Santa Úrsula' }, dia: 21, mes: 10 },
  { santo: { title: 'Data inválida' }, dia: 31, mes: 2 }
]

test('valida datas de onomástico e formata por extenso', () => {
  assert.equal(dataValida(29, 2), true)
  assert.equal(dataValida(30, 2), false)
  assert.equal(dataValida(31, 4), false)
  assert.equal(dataValida(0, 1), false)
  assert.equal(dataValida(1, 13), false)
  assert.equal(dataValida('29abc', 2), false)
  assert.deepEqual(normalizarData('13', '6'), { dia: 13, mes: 6 })
  assert.equal(normalizarData(32, 1), null)
  assert.equal(diasNoMes(2), 29)
  assert.equal(diasNoMes(13), 0)
  assert.equal(formatarData(13, 6), '13 de junho')
  assert.equal(formatarData(31, 4), '')
  assert.deepEqual(dataDeHoje(new Date(2026, 11, 24)), { dia: 24, mes: 12 })
})

test('lê dia e mês válidos da URL e ignora parâmetros incompletos ou inválidos', () => {
  assert.deepEqual(lerDataDaUrl('?dia=13&mes=6'), { dia: 13, mes: 6 })
  assert.deepEqual(lerDataDaUrl('dia=01&mes=01'), { dia: 1, mes: 1 })
  assert.equal(lerDataDaUrl('?dia=31&mes=2'), null)
  assert.equal(lerDataDaUrl('?dia=13'), null)
  assert.equal(lerDataDaUrl(''), null)
})

test('lista os santos do dia preservando a ordem do acervo', () => {
  const dia = [
    { santo: { title: 'A' }, dia: 13, mes: 6 },
    { santo: { title: 'B' }, dia: 13, mes: 6 },
    { santo: { title: 'C' }, dia: 14, mes: 6 }
  ]
  assert.deepEqual(santosDoDia(dia, 13, 6).map((s) => s.title), ['A', 'B'])
  assert.deepEqual(santosDoDia(dia, 31, 6), [])
  assert.deepEqual(santosDoDia(dia, 0, 6), [])
  assert.deepEqual(santosDoDia(null, 13, 6), [])
})

test('encontra o próximo dia com festa atravessando o ano e o 29 de fevereiro', () => {
  assert.deepEqual(proximoDiaComFesta(festas, 11, 1), { dia: 29, mes: 2, distancia: 49 })
  assert.deepEqual(proximoDiaComFesta(festas, 16, 3), { dia: 21, mes: 10, distancia: 219 })
  assert.deepEqual(proximoDiaComFesta(festas, 31, 12), { dia: 10, mes: 1, distancia: 10 })
  assert.deepEqual(proximoDiaComFesta(festas, 28, 2), { dia: 29, mes: 2, distancia: 1 })
  assert.equal(proximoDiaComFesta(festas, 31, 2), null)
  assert.equal(proximoDiaComFesta([{ santo: {}, dia: 30, mes: 2 }], 1, 1), null)
  assert.equal(proximoDiaComFesta([], 1, 1), null)
})
