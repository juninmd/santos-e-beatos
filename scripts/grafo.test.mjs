import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aplicarZoom, calcularLayout, H, W } from '../docs/.vitepress/components/graph/forceLayout.js'

const nos = Array.from({ length: 60 }, (_, i) => ({ id: `/santos/s${i}/` }))
const distancia = (pos, a, b) => Math.hypot(pos[a].x - pos[b].x, pos[a].y - pos[b].y)

test('o desenho é o mesmo em toda visita e cada estrela tem lugar', () => {
  const arestas = [{ source: nos[0].id, target: nos[1].id }, { source: nos[2].id, target: '/santos/nao-existe/' }]
  const pos = calcularLayout(nos, arestas)
  assert.deepEqual(pos, calcularLayout(nos, arestas))
  assert.equal(Object.keys(pos).length, nos.length)
  assert.ok(Object.values(pos).every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))
})

test('um laço aproxima as duas estrelas', () => {
  const [a, b] = [nos[0].id, nos[1].id]
  assert.ok(distancia(calcularLayout(nos, [{ source: a, target: b }]), a, b) < distancia(calcularLayout(nos, []), a, b))
})

test('o zoom para nos limites, mantém a proporção e o ponto sob o cursor', () => {
  const ponto = { x: 400, y: 300 }
  let view = { x: 0, y: 0, w: W, h: H }
  for (let i = 0; i < 100; i++) view = aplicarZoom(view, ponto, 0.9)
  assert.equal(view.w, W / 8)
  assert.ok(Math.abs(view.w / view.h - W / H) < 1e-9)
  assert.ok(Math.abs((ponto.x - view.x) / view.w - 400 / W) < 1e-9)
  for (let i = 0; i < 100; i++) view = aplicarZoom(view, ponto, 1.1)
  assert.equal(view.w, W * 1.5)
})
