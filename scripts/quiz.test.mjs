import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  criarRng,
  embaralhar,
  gerarPerguntas,
  lerSementeDaUrl,
  normalizarSemente,
  seculoRomano
} from '../docs/.vitepress/utils/quiz.js'

const acervo = [
  { url: '/santos/a/', type: 'santo', title: 'São A', century: 4, feastDay: '12 de outubro', tags: ['doutor'] },
  { url: '/santos/b/', type: 'santo', title: 'São B', century: 13, feastDay: '4 de outubro', tags: ['jovem'] },
  { url: '/santos/c/', type: 'santo', title: 'São C', century: 20, feastDay: '1 de novembro', tags: ['brasil'] },
  { url: '/santos/d/', type: 'santo', title: 'São D', century: 1, feastDay: '25 de dezembro', tags: ['martir'] },
  { url: '/beatos/e/', type: 'beato', title: 'Beata E', century: 4, feastDay: '7 de outubro', tags: ['brasil'] },
  { url: '/beatos/f/', type: 'beato', title: 'Beato F', century: 19, feastDay: '16 de julho', tags: ['doutor'] },
  { url: '/beatos/g/', type: 'beato', title: 'Beata G', century: 13, feastDay: '22 de fevereiro', tags: ['martir'] },
  { url: '/beatos/h/', type: 'beato', title: 'Beato H', century: 20, feastDay: '6 de maio', tags: ['jovem'] }
]

const esperado = Object.fromEntries(acervo.map((s) => [s.url, s]))
const FESTAS = {
  '/santos/a/': '12 de outubro', '/santos/b/': '4 de outubro', '/santos/c/': '1 de novembro',
  '/santos/d/': '25 de dezembro', '/beatos/e/': '7 de outubro', '/beatos/f/': '16 de julho',
  '/beatos/g/': '22 de fevereiro', '/beatos/h/': '6 de maio'
}

test('rng e embaralhamento são determinísticos e não mutam a lista', () => {
  const a = criarRng(42)
  const b = criarRng(42)
  assert.deepEqual([a(), a(), a()], [b(), b(), b()])
  const lista = [1, 2, 3, 4, 5]
  const copia = [...lista]
  const saida = embaralhar(lista, criarRng(7))
  assert.deepEqual(lista, copia)
  assert.deepEqual([...saida].sort((x, y) => x - y), copia)
  assert.deepEqual(saida, embaralhar(lista, criarRng(7)))
})

test('gera quiz determinístico, com 8 perguntas válidas e os quatro tipos', () => {
  const quiz = gerarPerguntas(acervo, { total: 8, semente: 42 })
  assert.equal(quiz.length, 8)
  assert.deepEqual(quiz, gerarPerguntas(acervo, { total: 8, semente: 42 }))
  assert.notDeepEqual(quiz, gerarPerguntas(acervo, { total: 8, semente: 7 }))
  assert.equal(new Set(quiz.map((q) => q.id)).size, 8)
  assert.deepEqual(new Set(quiz.map((q) => q.tipo)), new Set(['seculo', 'festa', 'tipo', 'tema']))

  for (const q of quiz) {
    assert.equal(q.alternativas.length, 4)
    assert.equal(new Set(q.alternativas).size, 4)
    assert.ok(q.correta >= 0 && q.correta < 4)
    assert.ok(esperado[q.santo.url], `santo desconhecido: ${q.santo.url}`)
    assert.equal(esperado[q.santo.url].title, q.santo.title)
    assert.ok(q.pergunta.length > 10)
    assert.ok(q.explicacao.includes(q.santo.title))
  }
})

test('a alternativa marcada como correta corresponde ao dado real do santo', () => {
  const quiz = gerarPerguntas(acervo, { total: 8, semente: 99 })
  for (const q of quiz) {
    const s = esperado[q.santo.url]
    const certa = q.alternativas[q.correta]
    if (q.tipo === 'seculo') {
      assert.equal(certa, `século ${seculoRomano(s.century)}`)
      assert.match(q.pergunta, /Em que século viveu/)
    } else if (q.tipo === 'festa') {
      assert.equal(certa, FESTAS[s.url])
      assert.match(q.pergunta, /Em que data é celebrada/)
    } else if (q.tipo === 'tipo') {
      assert.equal(certa, s.title)
      assert.equal(q.pergunta.includes('canonizado'), s.type === 'santo')
    } else {
      assert.equal(certa, s.title)
      assert.ok(s.tags.length > 0)
      const outros = q.alternativas.filter((alt) => alt !== certa).map((alt) => acervo.find((x) => x.title === alt))
      assert.ok(outros.every(Boolean))
      assert.ok(s.tags.some((tag) => outros.every((o) => !o.tags.includes(tag))))
    }
  }
})

test('ignora acervo inválido ou pequeno e respeita o total pedido', () => {
  assert.deepEqual(gerarPerguntas(null), [])
  assert.deepEqual(gerarPerguntas(acervo.slice(0, 3)), [])
  assert.deepEqual(gerarPerguntas(acervo, { total: 0 }), [])
  const sujo = [null, {}, { title: 'X' }, { url: '/x/' }, ...acervo]
  const quiz = gerarPerguntas(sujo, { total: 4, semente: 3 })
  assert.ok(quiz.length > 0 && quiz.length <= 4)
  assert.ok(quiz.every((q) => esperado[q.santo.url]))
  const pequeno = gerarPerguntas(acervo.slice(0, 4), { total: 8, semente: 5 })
  assert.ok(pequeno.length > 0 && pequeno.length <= 8)
})

test('valida século romano, semente e parâmetro da URL', () => {
  assert.equal(seculoRomano(1), 'I')
  assert.equal(seculoRomano(4), 'IV')
  assert.equal(seculoRomano(21), 'XXI')
  assert.equal(seculoRomano(0), '')
  assert.equal(seculoRomano(22), '')
  assert.equal(seculoRomano(1.5), '')
  assert.equal(normalizarSemente('abc'), 1)
  assert.equal(normalizarSemente(-12), 12)
  assert.equal(normalizarSemente(0), 0)
  assert.equal(lerSementeDaUrl('?semente=123'), 123)
  assert.equal(lerSementeDaUrl('semente=0'), 0)
  assert.equal(lerSementeDaUrl('?semente=abc'), null)
  assert.equal(lerSementeDaUrl('?semente=-1'), null)
  assert.equal(lerSementeDaUrl('?semente=99999999999'), null)
  assert.equal(lerSementeDaUrl(''), null)
})
