import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escaparIcs, gerarIcs } from '../docs/.vitepress/utils/ics.js'

test('escapa vírgula, ponto e vírgula, barra invertida e quebra de linha', () => {
  assert.equal(escaparIcs('Santa Gertrudes, a Grande'), 'Santa Gertrudes\\, a Grande')
  assert.equal(escaparIcs('a;b\\c\nd'), 'a\\;b\\\\c\\nd')
})

test('gera evento anual com título escapado e UID estável por URL', () => {
  const url = 'https://example.test/santos/santa-gertrudes/'
  const ics = gerarIcs([{ title: 'Santa Gertrudes, a Grande', month: 10, day: 16, url }])
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/)
  assert.match(ics, /\r\nDTSTART;VALUE=DATE:20251116\r\n/)
  assert.match(ics, /\r\nRRULE:FREQ=YEARLY\r\n/)
  assert.match(ics, /\r\nSUMMARY:Santa Gertrudes\\, a Grande\r\n/)
  assert.match(ics, /\r\nUID:santos-santa-gertrudes@santos-e-beatos\r\n/)
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'))

  const outro = gerarIcs([{ title: 'Santa Gertrudes, a Grande', month: 10, day: 16, url }])
  assert.equal(outro, ics)
})
