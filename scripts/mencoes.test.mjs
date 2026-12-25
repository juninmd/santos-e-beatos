import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { construirArestas, semTitulo } from '../docs/.vitepress/utils/mencoes.js'

const ACERVO = ['São José', 'São Paulo', 'São João Paulo II', 'São Paulo da Cruz', 'Santo André', 'São Nicolau',
  'Beato Álvaro del Portillo', 'São Bento', 'São Filipe', 'São Filipe Néri', 'São Peregrino', "Santa Joana d'Arc"]

// Quem é citado por uma biografia com este texto.
function citados(texto, titulo = 'Santa Fulana') {
  const paginas = [...ACERVO.filter((t) => t !== titulo).map((t) => [t, '']), [titulo, texto]]
    .map(([t, corpo]) => ({ id: t, nome: semTitulo(t), texto: corpo }))
  return construirArestas(paginas).map((a) => a.target).sort()
}

test('reconhece nomes que começam ou terminam em letra acentuada', () => {
  assert.deepEqual(citados('Devota de São José, conheceu Álvaro del Portillo.'), ['Beato Álvaro del Portillo', 'São José'])
  assert.deepEqual(citados('Era da cidade de Pedro e André.'), ['Santo André'])
})

test('conta só a menção mais longa', () => {
  assert.deepEqual(citados('Canonizada pelo Papa João Paulo II.'), ['São João Paulo II'])
  assert.deepEqual(citados('Entrou na ordem de São Paulo da Cruz.'), ['São Paulo da Cruz'])
})

test('não confunde homônimos com o santo', () => {
  assert.deepEqual(citados('O Papa Bento XVI, o rei Filipe II, José Moscati e São Nicolau de Tolentino.'), [])
  assert.deepEqual(citados('Filipe fundou o Oratório.', 'São Filipe Néri'), [])
  assert.deepEqual(citados('Foi peregrino em Roma.'), [])
})

test('separa São Paulo apóstolo da cidade', () => {
  assert.deepEqual(citados('Mudou-se para São Paulo em 1903.'), [])
  assert.deepEqual(citados('Faleceu em 1948, São Paulo, Brasil.'), [])
  assert.deepEqual(citados('Lia as Epístolas de São Paulo.'), ['São Paulo'])
})

test('nome composto vale com qualquer caixa e a página não cita a si mesma', () => {
  assert.deepEqual(citados("Inspirou Joana D'Arc."), ["Santa Joana d'Arc"])
  assert.deepEqual(citados('São Bento escreveu a Regra.', 'São Bento'), [])
})

test('laços do acervo real', () => {
  const pagina = (id, titulo) => ({ id, nome: semTitulo(titulo), texto: readFileSync(`docs/${id}/index.md`, 'utf8') })
  const arestas = construirArestas([
    pagina('santos/sao-paulo', 'São Paulo'), pagina('santos/santo-andre', 'Santo André'),
    pagina('santos/sao-filipe', 'São Filipe'), pagina('santos/sao-lucas', 'São Lucas'),
    pagina('santos/santa-paulina', 'Santa Paulina')
  ]).map((a) => `${a.source} > ${a.target}`)
  assert.ok(arestas.includes('santos/sao-filipe > santos/santo-andre'))
  assert.ok(arestas.includes('santos/sao-lucas > santos/sao-paulo'))
  assert.ok(!arestas.includes('santos/santa-paulina > santos/sao-paulo')) // viveu na cidade de São Paulo
})
