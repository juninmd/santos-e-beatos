import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { dividirFalas, TAMANHO_MAXIMO } from '../docs/.vitepress/utils/falas.js'

const pagina = fs.readFileSync(new URL('../docs/santos/santo-agostinho/index.md', import.meta.url), 'utf8')

test('nenhuma fala passa do limite e nada do texto se perde', () => {
  const falas = dividirFalas(pagina)
  assert.ok(falas.length > 10)
  assert.ok(falas.every((f) => f.texto.length <= TAMANHO_MAXIMO))
  assert.ok(falas.every((f) => pagina.startsWith(f.texto, f.inicio)))
  const semEspacos = (t) => t.replace(/\s+/g, '')
  assert.equal(semEspacos(falas.map((f) => f.texto).join('')), semEspacos(pagina))
})

test('corta no fim da frase; sem ponto, na vírgula; sem vírgula, no espaço', () => {
  const frase = `${'a'.repeat(120)}. ${'b'.repeat(120)}.`
  assert.deepEqual(dividirFalas(frase).map((f) => f.inicio), [0, 122])
  const virgula = `${'a'.repeat(90)}, ${'b'.repeat(60)} ${'c'.repeat(90)}`
  assert.equal(dividirFalas(virgula)[1].inicio, 92)
  const espaco = `${'a'.repeat(150)} ${'b'.repeat(100)}`
  assert.equal(dividirFalas(espaco)[1].inicio, 151)
  assert.equal(dividirFalas('a'.repeat(450)).length, 3)
})

test('recomeça do ponto pedido, para trocar a velocidade no meio', () => {
  const texto = 'Primeira frase.\nSegunda frase.\n'
  assert.deepEqual(dividirFalas(texto, 16), [{ inicio: 16, texto: 'Segunda frase.\n' }])
  assert.deepEqual(dividirFalas(texto, texto.length), [])
})
