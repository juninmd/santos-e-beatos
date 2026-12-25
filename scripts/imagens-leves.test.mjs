import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { aliviarImagens, LARGURA_MAXIMA } from '../docs/.vitepress/imagens-leves.mjs'

const site = (t) => {
  const pasta = mkdtempSync(join(tmpdir(), 'imagens-'))
  t.after(() => rmSync(pasta, { recursive: true }))
  mkdirSync(join(pasta, 'assets'))
  return pasta
}
const ruido = (largura) => sharp(randomBytes(largura * 40 * 3), { raw: { width: largura, height: 40, channels: 3 } })

test('imagem grande encolhe no mesmo endereço e no formato da extensão', async (t) => {
  const pasta = site(t)
  const nomes = { 'retrato.jpg': 'jpeg', 'capa.PNG': 'png' }
  for (const nome in nomes) writeFileSync(join(pasta, 'assets', nome), await ruido(2000).png().toBuffer())
  const peso = () => Object.keys(nomes).reduce((soma, nome) => soma + statSync(join(pasta, 'assets', nome)).size, 0)

  const antes = peso()
  const { imagens, economia } = await aliviarImagens(pasta)
  assert.equal(imagens, 2)
  assert.equal(economia, antes - peso())
  for (const [nome, formato] of Object.entries(nomes)) {
    const { width, format } = await sharp(join(pasta, 'assets', nome)).metadata()
    assert.deepEqual([width, format], [LARGURA_MAXIMA, formato], nome)
  }
})

test('imagem que já é leve e arquivos de outro tipo ficam byte a byte iguais', async (t) => {
  const pasta = site(t)
  const leve = await ruido(8).jpeg({ quality: 1, mozjpeg: true }).toBuffer()
  writeFileSync(join(pasta, 'leve.jpg'), leve)
  writeFileSync(join(pasta, 'banner.svg'), '<svg/>')
  assert.equal((await aliviarImagens(pasta)).economia, 0)
  assert.deepEqual(readFileSync(join(pasta, 'leve.jpg')), leve)
  assert.equal(readFileSync(join(pasta, 'banner.svg'), 'utf8'), '<svg/>')
})
