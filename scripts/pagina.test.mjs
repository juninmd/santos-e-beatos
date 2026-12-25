import assert from 'node:assert/strict'
import { test } from 'node:test'
import { itensDoMapa, lerItens } from '../docs/.vitepress/utils/pinos.js'
import { slugsRepetidos, verificarPagina } from './lib/pagina.mjs'

const PINOS = `[
  { lat: 1.5, lng: -2, title: "Cidade A", description: "Nasceu aqui.", type: "nascimento" },
  { lat: -3, lng: 4, title: "Cidade B", description: "Morreu aqui.", type: "morte" },
]`
const pagina = (pinos = PINOS) => `---
title: Santo Exemplo
description: Página de teste.
---

# Santo Exemplo

![Santo Exemplo](imagens/retrato.svg)

> Uma frase.

<TextToSpeech />

- **Nascimento:** ano 1
- **Morte:** ano 2
- **Canonização:** ano 3
- **Festa Litúrgica:** 1 de janeiro

## Biografia

## Milagres

## Cidades por onde passou

## Impacto Hoje

<MiracleMap :items='${pinos}' />
`
const verificar = (texto) => verificarPagina(texto, () => true)

test('lê aspas simples e duplas, negativos, vírgula final, escape e lista vazia', () => {
  assert.deepEqual(lerItens('[]'), [])
  assert.deepEqual(lerItens(`[{ lat: -1.5, 'lng': 2e1, title: 'D\\'Ávila', "x": "a\\u0027b" }, ]`), [
    { lat: -1.5, lng: 20, title: "D'Ávila", x: "a'b" }
  ])
})

test('troca entidades HTML como o navegador faz no atributo', () => {
  assert.deepEqual(lerItens('[{ title: "Sant&#39;Agnese &amp; dell&#x27;Umbria" }]'), [
    { title: "Sant'Agnese & dell'Umbria" }
  ])
})

test('recusa código e não executa nada', () => {
  globalThis.sentinela = 0
  for (const mau of [
    '[(globalThis.sentinela++, { lat: 0 })]',
    '[globalThis.sentinela++]',
    '[process.exit(1)]',
    '[...outro]',
    '[{ lat: foo }]',
    '[`x${globalThis.sentinela++}`]',
    '[{ get lat() { return 1 } }]',
    '[1 + 1]',
    '[1] [2]',
    '[1',
    '{ lat: 1 }',
    ''
  ]) {
    assert.throws(() => lerItens(mau), SyntaxError, mau)
  }
  assert.equal(globalThis.sentinela, 0)
  delete globalThis.sentinela
})

test('página completa passa, inclusive com fim de linha do Windows', () => {
  assert.deepEqual(verificar(pagina()), [])
  assert.deepEqual(verificar(pagina().replace(/\n/g, '\r\n')), [])
})

test('aponta mapa com código, coordenada fora da faixa e 0, 0', () => {
  assert.match(verificar(pagina('[(alert(1), {})]')).join(), /mapa inválido: expressão não permitida/)
  assert.deepEqual(verificar(pagina('[{ title: "Sant\'Anna" }]')), [
    'mapa inválido: use &#39; no lugar de apóstrofo dentro de :items'
  ])
  const ruim = PINOS.replace('lat: 1.5', 'lat: 91').replace('lat: -3, lng: 4', 'lat: 0, lng: 0')
  assert.deepEqual(verificar(pagina(ruim)), ['latitude inválida em "Cidade A"', 'coordenada 0, 0 em "Cidade B"'])
  assert.deepEqual(verificar(pagina(ruim.replace('91', '1').replace('Cidade B', 'Local desconhecido'))), [])
})

test('itensDoMapa devolve null sem mapa e avisa a mesma pasta nos dois acervos', () => {
  assert.equal(itensDoMapa('# sem mapa'), null)
  assert.deepEqual(
    slugsRepetidos([{ tipo: 'santos', slug: 'a' }, { tipo: 'beatos', slug: 'a' }, { tipo: 'beatos', slug: 'b' }]),
    ['a']
  )
})
