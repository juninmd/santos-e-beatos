// SEO/indexação: sitemap, canonical, Open Graph e dados estruturados.
// A URL canônica de cada página é a mesma no <link rel="canonical">,
// no og:url e no sitemap.xml.
import fs from 'node:fs'

export const ORIGEM = 'https://juninmd.github.io/santos-e-beatos'
const DESCRICAO_SITE =
  'Biografias, milagres, mapas e laços de santos e beatos da Igreja Católica.'

// Ficha duplicada: a mesma pessoa existe em santos/ e beatos/ com o mesmo
// título e descrição. A cópia em santos/ continua acessível por URL direta,
// mas fora do índice e do sitemap até o acervo decidir qual fica.
const DUPLICADAS = new Set(['santos/santa-elena-guerra/index.md'])

const ehFicha = (relativePath) => /^(santos|beatos)\/[^/]+\/index\.md$/.test(relativePath)

// docs/index.md -> / · docs/santos/index.md -> /santos/
// docs/santos/<slug>/index.md -> /santos/<slug>/ · docs/explorar.md -> /explorar
export const caminhoCanonico = (relativePath) => {
  const semExtensao = relativePath.replace(/\.md$/, '')
  if (semExtensao === 'index') return '/'
  if (semExtensao.endsWith('/index')) return `/${semExtensao.slice(0, -'index'.length)}`
  return `/${semExtensao}`
}

const urlCanonica = (relativePath) => ORIGEM + caminhoCanonico(relativePath)

// Primeira prosa útil da página, para description de quem não tem no frontmatter.
const derivarDescricao = (relativePath) => {
  let fonte = ''
  try {
    fonte = fs.readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8')
  } catch {
    return DESCRICAO_SITE
  }
  const corpo = fonte.replace(/^---\n[\s\S]*?\n---\n/, '')
  for (const bloco of corpo.split(/\n\s*\n/)) {
    const texto = bloco
      .replace(/<[^>]+>/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[#>*_`]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (texto.length >= 40 && !texto.startsWith('-')) {
      return texto.length > 160 ? `${texto.slice(0, 157).replace(/\s+\S*$/, '')}…` : texto
    }
  }
  return DESCRICAO_SITE
}

// Description única por página: quem já tem no frontmatter mantém;
// quem não tem (índices de seção) ganha uma derivada do próprio conteúdo.
export const transformPageData = (pageData) => {
  if (!pageData.frontmatter?.description) {
    const descricao = derivarDescricao(pageData.relativePath)
    pageData.description = descricao
    pageData.frontmatter = { ...pageData.frontmatter, description: descricao }
  }
}

const dadosEstruturados = (pageData, canonica, descricao) => {
  const base = { '@context': 'https://schema.org', inLanguage: 'pt-BR', url: canonica }
  if (pageData.relativePath === 'index.md') {
    return {
      ...base,
      '@type': 'WebSite',
      name: 'Santos e Beatos da Igreja Católica',
      description: descricao
    }
  }
  if (ehFicha(pageData.relativePath)) {
    return {
      ...base,
      '@type': 'Person',
      name: pageData.title,
      description: descricao,
      mainEntityOfPage: canonica,
      isPartOf: { '@type': 'WebSite', name: 'Santos e Beatos da Igreja Católica', url: `${ORIGEM}/` }
    }
  }
  const colecao = ['santos/index.md', 'beatos/index.md', 'explorar.md'].includes(
    pageData.relativePath
  )
  return {
    ...base,
    '@type': colecao ? 'CollectionPage' : 'WebPage',
    name: pageData.title,
    description: descricao
  }
}

export const transformHead = ({ pageData, description }) => {
  if (pageData.relativePath === '404.md') {
    return [['meta', { name: 'robots', content: 'noindex, follow' }]]
  }
  const canonica = urlCanonica(pageData.relativePath)
  const titulo = pageData.title || 'Santos e Beatos da Igreja Católica'
  const imagem = `${ORIGEM}/banner.svg`
  const head = [
    ['link', { rel: 'canonical', href: canonica }],
    ['meta', { property: 'og:type', content: ehFicha(pageData.relativePath) ? 'article' : 'website' }],
    ['meta', { property: 'og:site_name', content: 'Santos e Beatos da Igreja Católica' }],
    ['meta', { property: 'og:locale', content: 'pt_BR' }],
    ['meta', { property: 'og:title', content: titulo }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:url', content: canonica }],
    ['meta', { property: 'og:image', content: imagem }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: titulo }],
    ['meta', { name: 'twitter:description', content: description }],
    ['meta', { name: 'twitter:image', content: imagem }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify(dadosEstruturados(pageData, canonica, description))
    ]
  ]
  if (DUPLICADAS.has(pageData.relativePath)) {
    head.push(['meta', { name: 'robots', content: 'noindex, follow' }])
  }
  return head
}

// Sitemap nativo do VitePress, normalizado para a forma canônica:
// sem duplicatas, sem a ficha duplicada, sem 404.
export const sitemap = {
  // Barra final obrigatória: sem ela a resolução de URL relativa do
  // VitePress troca o segmento /santos-e-beatos pelo caminho da página.
  hostname: `${ORIGEM}/`,
  transformItems: (items) => {
    const vistos = new Set()
    return items
      .map((item) => ({ ...item, url: item.url.replace(/^\//, '').replace(/index\.html$/, '').replace(/\.html$/, '') }))
      .filter((item) => {
        if (item.url === '404' || item.url === 'santos/santa-elena-guerra/') return false
        if (vistos.has(item.url)) return false
        vistos.add(item.url)
        return true
      })
      .map((item) => ({
        ...item,
        changefreq: 'monthly',
        priority:
          item.url === ''
            ? 1.0
            : item.url === 'santos/' || item.url === 'beatos/'
              ? 0.9
              : /^(santos|beatos)\/[^/]+\/$/.test(item.url)
                ? 0.8
                : 0.6
      }))
  }
}
