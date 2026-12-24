import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  alternarLida,
  normalizarLidas,
  resumoProgresso,
  sugestoesLeitura,
  ultimasLidas
} from '../docs/.vitepress/utils/caminho.js'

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
