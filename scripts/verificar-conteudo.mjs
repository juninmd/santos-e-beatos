// Valida a estrutura de todas as páginas de santos e beatos.
// Uso: node scripts/verificar-conteudo.mjs  (sai com código 1 se achar problema)
import fs from 'node:fs'
import path from 'node:path'
import { slugsRepetidos, verificarPagina } from './lib/pagina.mjs'

const DOCS = path.join(process.cwd(), 'docs')

const paginas = []
for (const tipo of ['santos', 'beatos']) {
  for (const slug of fs.readdirSync(path.join(DOCS, tipo)).sort()) {
    const dir = path.join(DOCS, tipo, slug)
    const arquivo = path.join(dir, 'index.md')
    if (fs.statSync(dir).isDirectory() && fs.existsSync(arquivo)) paginas.push({ tipo, slug, dir, arquivo })
  }
}

const problemas = paginas.flatMap((p) =>
  verificarPagina(fs.readFileSync(p.arquivo, 'utf8'), (img) => fs.existsSync(path.join(p.dir, img))).map(
    (msg) => `${p.tipo}/${p.slug}: ${msg}`
  )
)
for (const slug of slugsRepetidos(paginas)) problemas.push(`${slug}: existe em santos/ e em beatos/`)

console.log(`páginas verificadas: ${paginas.length}`)
if (problemas.length) {
  console.error(`\nproblemas encontrados: ${problemas.length}`)
  console.error(problemas.join('\n'))
  process.exit(1)
}
console.log('nenhum problema encontrado')
