// Versões leves das imagens, só no site gerado: os originais em imagens/ não mudam (#209).
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { extname, join } from 'node:path'
import sharp from 'sharp'

// O dobro da largura da coluna de leitura: nítido em tela retina.
export const LARGURA_MAXIMA = 1376

const jpeg = (imagem) => imagem.jpeg({ quality: 80, mozjpeg: true })
const formatos = {
  '.jpg': jpeg,
  '.jpeg': jpeg,
  '.png': (imagem) => imagem.png({ quality: 90, effort: 4, compressionLevel: 9 })
}
const formatoDe = (arquivo) => formatos[extname(arquivo).toLowerCase()]

// Mesmo endereço e mesmo formato da extensão; se não ficar menor, o original permanece.
async function aliviar(arquivo) {
  const original = await readFile(arquivo)
  const imagem = sharp(original).rotate().resize({ width: LARGURA_MAXIMA, withoutEnlargement: true })
  const leve = await formatoDe(arquivo)(imagem).toBuffer()
  if (leve.length >= original.length) return 0
  await writeFile(arquivo, leve)
  return original.length - leve.length
}

export async function aliviarImagens(pasta) {
  const entradas = await readdir(pasta, { recursive: true, withFileTypes: true })
  const fila = entradas.filter((e) => e.isFile() && formatoDe(e.name)).map((e) => join(e.parentPath, e.name))
  const resultado = { imagens: fila.length, economia: 0 }
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (let arquivo = fila.pop(); arquivo; arquivo = fila.pop()) {
      const economia = await aliviar(arquivo)
      resultado.economia += economia
    }
  }))
  console.log(`imagens leves: ${resultado.imagens} arquivos, ${Math.round(resultado.economia / 1e6)} MB a menos`)
  return resultado
}
