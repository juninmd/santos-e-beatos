import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import {
  ASSINATURA,
  dadosDoSantinho,
  lerSantoDaUrl,
  nomeArquivo,
  quebrarTexto,
  slug,
  urlDoSantinho
} from '../docs/.vitepress/utils/cartao.js'
import { desenharCartao } from '../docs/.vitepress/components/cartao/desenharCartao.js'

const acervo = [
  { url: '/santos/sao-francisco-de-assis/', title: 'São Francisco de Assis', quote: 'Senhor, fazei de mim um instrumento.', feastDay: '4 de outubro', type: 'santo' },
  { url: '/beatos/beata-albertina-berkenbrock/', title: 'Beata Albertina Berkenbrock', quote: 'Perdoo-te.', feastDay: '15 de junho', type: 'beato' }
]

test('lê apenas um santo existente no acervo a partir da URL', () => {
  assert.equal(lerSantoDaUrl(`?santo=${encodeURIComponent('/santos/sao-francisco-de-assis/')}`, acervo).title, 'São Francisco de Assis')
  assert.equal(lerSantoDaUrl('?santo=%2Fbeatos%2Fbeata-albertina-berkenbrock%2F', acervo).type, 'beato')
  assert.equal(lerSantoDaUrl('?santo=https://evil.test/', acervo), null)
  assert.equal(lerSantoDaUrl('?santo=/santos/inexistente/', acervo), null)
  assert.equal(lerSantoDaUrl('', acervo), null)
  assert.equal(lerSantoDaUrl('?santo=/santos/sao-francisco-de-assis/', null), null)
})

test('ida e volta do link e nome de arquivo seguro', () => {
  for (const santo of acervo) {
    const link = urlDoSantinho(santo)
    assert.match(link, /^\?santo=/)
    assert.equal(lerSantoDaUrl(link, acervo), santo)
  }
  assert.equal(nomeArquivo(acervo[0]), 'santinho-sao-francisco-de-assis.png')
  assert.equal(nomeArquivo(acervo[1]), 'santinho-beata-albertina-berkenbrock.png')
  assert.equal(slug('São João Paulo II'), 'sao-joao-paulo-ii')
  assert.equal(nomeArquivo({ url: '/santos/../../etc/passwd/' }), 'santinho-passwd.png')
  assert.equal(nomeArquivo({ title: 'Ágape' }), 'santinho-agape.png')
  assert.equal(nomeArquivo(null), 'santinho-santo.png')
})

test('quebra o texto medido, corta no limite e usa reticências', () => {
  const medir = (texto) => String(texto).length * 10
  assert.deepEqual(quebrarTexto('um dois tres quatro', medir, 100, 3), ['um dois', 'tres', 'quatro'])
  const duas = quebrarTexto('um dois tres quatro', medir, 100, 2)
  assert.equal(duas.length, 2)
  assert.ok(duas.every((l) => medir(l) <= 100))
  assert.ok(duas[1].endsWith('…'))
  const grande = quebrarTexto('supercalifragilisticoespialidoso', medir, 100, 1)
  assert.equal(grande.length, 1)
  assert.ok(medir(grande[0]) <= 100 && grande[0].endsWith('…'))
  assert.equal(quebrarTexto('', medir, 100, 3).length, 0)
  assert.deepEqual(quebrarTexto(null, medir, 100, 3), [])
  assert.deepEqual(quebrarTexto('abc', medir, 100, 0), [])
  assert.deepEqual(quebrarTexto('abc', medir, 100, 3), ['abc'])
})

test('normaliza os dados do santinho mesmo com campos ausentes', () => {
  assert.deepEqual(dadosDoSantinho(acervo[0], { tipo: 'Santo', seculo: 'XIII' }), {
    titulo: 'São Francisco de Assis',
    citacao: 'Senhor, fazei de mim um instrumento.',
    festa: '4 de outubro',
    tipo: 'Santo',
    seculo: 'XIII',
    assinatura: ASSINATURA
  })
  const vazio = dadosDoSantinho(null)
  assert.equal(vazio.titulo, 'Santo')
  assert.equal(vazio.citacao, '')
  assert.equal(vazio.festa, '')
})

test('desenha retrato, título, frase, festa e assinatura no canvas', () => {
  const textos = []
  const imagens = []
  const gradiente = { addColorStop() {} }
  const ctx = new Proxy({}, {
    get(_, prop) {
      if (prop === 'measureText') return (texto) => ({ width: String(texto).length * 15 })
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => gradiente
      if (prop === 'drawImage') return (...args) => imagens.push(args)
      if (prop === 'fillText') return (texto, x, y) => textos.push({ texto: String(texto), x, y })
      return () => {}
    },
    set(alvo, prop, valor) { alvo[prop] = valor; return true }
  })
  const cartao = dadosDoSantinho(acervo[0], { tipo: 'Santo', seculo: 'XIII' })
  desenharCartao(ctx, cartao, { naturalWidth: 600, naturalHeight: 800 })
  assert.equal(imagens.length, 1)
  assert.equal(imagens[0][0].naturalWidth, 600)
  assert.ok(textos.some((t) => t.texto === cartao.titulo))
  assert.ok(textos.some((t) => t.texto.includes('Senhor, fazei de mim')))
  assert.ok(textos.some((t) => t.texto.includes('FESTA LITÚRGICA')))
  assert.ok(textos.some((t) => t.texto.includes('4 DE OUTUBRO')))
  assert.ok(textos.some((t) => t.texto === ASSINATURA))
  assert.ok(textos.some((t) => t.texto.includes('SÉCULO XIII')))
})

test('sem imagem, usa a inicial sobre o vitral', () => {
  const textos = []
  const ctx = new Proxy({}, {
    get(_, prop) {
      if (prop === 'measureText') return (texto) => ({ width: String(texto).length * 15 })
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => ({ addColorStop() {} })
      if (prop === 'drawImage') return () => { throw new Error('não deveria desenhar imagem') }
      if (prop === 'fillText') return (texto) => textos.push(String(texto))
      return () => {}
    },
    set(alvo, prop, valor) { alvo[prop] = valor; return true }
  })
  desenharCartao(ctx, dadosDoSantinho(acervo[0]), null)
  assert.ok(textos.includes('F'))
  assert.ok(textos.some((t) => t.includes('instrumento')))
})

test('página, registro e atalho na biografia estão ligados', () => {
  const pagina = readFileSync('docs/cartao.md', 'utf8')
  assert.match(pagina, /^title: Santinho para compartilhar$/m)
  assert.match(pagina, /<CartaoSanto \/>/)
  assert.match(readFileSync('docs/.vitepress/theme/index.js', 'utf8'), /CartaoSanto/)
  assert.match(readFileSync('docs/.vitepress/components/saint/SaintHero.vue', 'utf8'), /\/cartao/)
})

test('todo o acervo gera nome de arquivo único e seguro', () => {
  const paginas = ['santos', 'beatos'].flatMap((tipo) =>
    readdirSync(`docs/${tipo}`)
      .filter((slugPagina) => existsSync(`docs/${tipo}/${slugPagina}/index.md`))
      .map((slugPagina) => {
        const src = readFileSync(`docs/${tipo}/${slugPagina}/index.md`, 'utf8')
        return {
          url: `/${tipo}/${slugPagina}/`,
          title: (src.match(/^title:\s*(.+)$/m) || [])[1],
          quote: (src.match(/^>\s*(.+)$/m) || [])[1],
          feastDay: (src.match(/^-\s*\*\*Festa Litúrgica:\*\*\s*(.+)$/m) || [])[1]
        }
      }))
  assert.equal(paginas.length, 419)
  const nomes = paginas.map((p) => nomeArquivo(p))
  assert.equal(new Set(nomes).size, paginas.length)
  assert.ok(nomes.every((n) => /^santinho-[a-z0-9-]+\.png$/.test(n) && n.length < 90))
  assert.ok(paginas.every((p) => p.quote && p.feastDay))
  assert.equal(lerSantoDaUrl(urlDoSantinho(paginas[0]), paginas), paginas[0])
})
