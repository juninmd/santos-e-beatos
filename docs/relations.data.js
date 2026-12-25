import { createContentLoader } from 'vitepress'
import { construirArestas, semTitulo } from './.vitepress/utils/mencoes.js'

export default createContentLoader(['santos/**/*.md', 'beatos/**/*.md'], {
  includeSrc: true,
  transform(rawData) {
    const paginas = rawData.filter((page) => page.url !== '/santos/' && page.url !== '/beatos/')

    const nos = paginas.map((page) => {
      const titulo = page.frontmatter?.title || (page.src.match(/^#\s+(.+)$/m) || [])[1] || 'Sem Título'
      return {
        id: page.url,
        title: titulo.trim(),
        nome: semTitulo(titulo),
        type: page.url.startsWith('/santos/') ? 'santo' : 'beato'
      }
    })

    // Menção cruzada: A -> B se a biografia de A cita o santo ou beato B.
    const arestas = construirArestas(paginas.map((page, i) => ({ id: page.url, nome: nos[i].nome, texto: page.src })))

    return { nos, arestas }
  }
})
