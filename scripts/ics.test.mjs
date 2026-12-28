import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { destaqueDoDia, festaEm, parseFestas } from '../docs/.vitepress/utils/festas.js'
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

const datas = (texto) => parseFestas(texto).map((f) => `${f.day}/${f.month + 1}`)

const acervo = ['santos', 'beatos'].flatMap((tipo) =>
  readdirSync(`docs/${tipo}`).filter((slug) => existsSync(`docs/${tipo}/${slug}/index.md`)).map((slug) => {
    const src = readFileSync(`docs/${tipo}/${slug}/index.md`, 'utf8')
    return { slug, feastDay: (src.match(/^-\s*\*\*Festa Litúrgica:\*\*\s*(.+)$/m) || [])[1] }
  }))

test('lê todas as datas da festa, na ordem do texto', () => {
  assert.deepEqual(datas('24 de junho (Nascimento) e 29 de agosto (Martírio)'), ['24/6', '29/8'])
  assert.deepEqual(datas('10 e 11 de agosto (veneração popular)'), ['10/8', '11/8'])
  assert.deepEqual(datas('28 de agosto (Estados Unidos) / 1º de julho (Universal)'), ['28/8', '1/7'])
  assert.deepEqual(datas('03 de Março<br>'), ['3/3'])
})

test('ignora data antiga e texto sem data', () => {
  assert.deepEqual(datas('9 de maio (anteriormente 15 de março)'), ['9/5'])
  for (const vazio of ['', null, undefined, 'Terceiro domingo de Páscoa']) assert.deepEqual(datas(vazio), [])
})

test('no acervo real, cada santo aparece em todas as suas festas', () => {
  const em = (dia, mes) => festaEm(acervo, dia, mes - 1).map((s) => s.slug)
  assert.ok(em(19, 3).includes('sao-jose') && em(1, 5).includes('sao-jose'))
  assert.ok(em(24, 6).includes('sao-joao-batista') && em(29, 8).includes('sao-joao-batista'))
  assert.ok(!em(15, 3).includes('santa-luisa-de-marillac') && !em(5, 3).includes('santa-luisa-de-marillac'))
  assert.deepEqual(acervo.filter((s) => !parseFestas(s.feastDay).length).map((s) => s.slug), [])
})

test('a segunda festa vira outro evento na agenda, sem mudar o UID da primeira', () => {
  const url = 'https://example.test/santos/sao-jose/'
  const ics = gerarIcs([{ title: 'São José', month: 2, day: 19, url }, { title: 'São José', month: 4, day: 1, url }])
  assert.deepEqual(ics.match(/^UID:.+$/gm).map((l) => l.trim()),
    ['UID:santos-sao-jose@santos-e-beatos', 'UID:santos-sao-jose-0501@santos-e-beatos'])
})

test('cada ano destaca outro santo da mesma data, e todos têm a sua vez', () => {
  assert.deepEqual([2025, 2026, 2027, 2028].map((ano) => destaqueDoDia(['a', 'b', 'c'], ano)), ['a', 'b', 'c', 'a'])
  assert.equal(destaqueDoDia(['só'], 2026), 'só')

  const dividido = festaEm(acervo, 31, 0)
  assert.ok(dividido.length > 1)
  const vistos = new Set(dividido.map((_, i) => destaqueDoDia(dividido, 2026 + i)))
  assert.equal(vistos.size, dividido.length)
})
