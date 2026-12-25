# Santos e Beatos

**Portal de biografias, milagres e mapas de 419 santos e beatos da Igreja Católica — para ler, ouvir e explorar.**

Site: **[juninmd.github.io/santos-e-beatos](https://juninmd.github.io/santos-e-beatos/)**

<p align="center">
  <img src="docs/prints/home.png" width="860" alt="Página inicial com o título Vidas que viraram luz, busca, vitral e o santo do dia">
</p>

## O que é

Um acervo em português com **217 santos** e **202 beatos** — 419 verbetes, acompanhados de **551 imagens**. Cada página reúne biografia, datas, festa litúrgica, milagres ou martírio, curiosidades e um mapa dos lugares por onde a pessoa passou.

O site é estático, feito com [VitePress](https://vitepress.dev/), e publicado pelo workflow de GitHub Pages a cada push em `master`. O mesmo conteúdo pode ser lido localmente, sem banco de dados e sem backend.

## Telas

| Verbete | Explorar |
| --- | --- |
| ![Página de Santo Agostinho com retrato, citação e botão de ouvir](docs/prints/santo.png) | ![Acervo com filtros por tipo, tema e século](docs/prints/explorar.png) |
| **Calendário** | **Constelação** |
| ![Festas de outubro, com botão para levar à agenda](docs/prints/calendario.png) | ![Grafo com os laços de São Francisco de Assis em destaque](docs/prints/constelacao.png) |

## Como navegar

| Seção | O que tem |
|---|---|
| **Início** | Santo do dia, festas da semana e atalhos para o acervo |
| **Explorar** | Todos os verbetes, com filtros por tipo, tema e século, e favoritos salvos no navegador |
| **Meu caminho** | Progresso de leitura salvo no navegador: marque biografias como lidas e acompanhe o percentual do acervo |
| **Santos** e **Beatos** | Listas A–Z completas, com o explorador embutido |
| **Calendário** | Festas mês a mês, com exportação para a agenda |
| **Onomástico** | Escolha o dia e o mês do seu aniversário ou nome e veja quem a Igreja celebra, com link compartilhável |
| **Quiz** | Oito perguntas geradas do acervo, com link próprio para desafiar alguém |
| **Mapa** | Nascimentos, mortes, milagres e relíquias em um mapa-múndi interativo |
| **Constelação** | Grafo das citações entre verbetes: cada linha liga quem é citado na biografia de quem |

A busca é local e a narração em voz alta fica disponível nas páginas dos verbetes. Não há login nem backend: os favoritos, o progresso de leitura e as preferências ficam no armazenamento local do navegador.

## O que há em cada verbete

O topo traz a imagem, uma citação e os campos **Nascimento**, **Morte**, **Canonização** ou **Beatificação** e **Festa Litúrgica**. Depois vêm as seções **Biografia**, **Milagres** (ou **Martírio**), **Curiosidades**, **Cidades por onde passou** e **Impacto Hoje**.

O mapa de cada página é montado com o componente `MiracleMap` e marcadores de nascimento, vida, morte e devoção.

## Estrutura

```text
docs/
├── index.md, explorar.md, calendario.md, onomastico.md, quiz.md, mapa.md, grafo.md, caminho.md
├── santos/<slug>/index.md          # 217 verbetes
├── santos/<slug>/imagens/          # retratos e obras
├── beatos/<slug>/index.md          # 202 verbetes
├── beatos/<slug>/imagens/
├── .vitepress/config.js            # navegação, busca local e sidebar
├── .vitepress/components/          # explorador, calendário, mapa, grafo, quiz, narração
├── saints.data.js                  # carrega e normaliza os verbetes
├── relations.data.js               # citações cruzadas para o grafo
└── mapa.data.js                    # pinos de todos os MiracleMap
scripts/
├── verificar-conteudo.mjs          # valida a estrutura de todas as páginas
├── gerar-indices.mjs               # regenera sidebar e listas A–Z
├── gerar-retratos.mjs              # gera cartões SVG para páginas sem imagem
├── lib/readme.mjs                  # edita a seção de lista do README
└── *.test.mjs                      # testes de unidade
```

Cada entrada é um diretório com `index.md` e uma pasta `imagens/`. Não há CMS: o conteúdo é o próprio Markdown.

## Rodando localmente

Pré-requisito: Node.js 20, a versão fixada em `.nvmrc`.

```bash
npm ci
npm run docs:dev      # servidor de desenvolvimento do VitePress
npm run docs:build    # build estático em docs/.vitepress/dist
npm run docs:preview  # serve o build local
npm test              # valida o conteúdo e roda os testes
```

`npm test` roda `scripts/verificar-conteudo.mjs`, que falha se uma página não tiver frontmatter com `title` e `description`, H1, citação, `<TextToSpeech />`, imagem local existente, os campos de datas, a seção de milagres ou martírio e um `<MiracleMap>` com pinos válidos. Em seguida roda `node --test` sobre os testes de unidade em `scripts/*.test.mjs`: lista do README, exportação da agenda, caminho de leitura e quiz.

## Como contribuir e corrigir

1. Crie `docs/santos/<slug>/index.md` ou `docs/beatos/<slug>/index.md` seguindo uma página existente.
2. Coloque a imagem em `imagens/` dentro da pasta do verbete. O validador recusa imagem externa.
3. Preencha os campos e as seções obrigatórias e inclua o `<MiracleMap>` com as coordenadas.
4. Rode `npm test` e depois `npm run docs:dev` para conferir a renderização.
5. Para correções de datas, nomes ou referências, abra uma issue ou um pull request com a fonte.

Os scripts auxiliares completam o trabalho:

```bash
npm run conteudo:verificar   # o mesmo validador do npm test
npm run conteudo:indices     # regenera sidebar e as listas A–Z
npm run conteudo:retratos    # gera cartões SVG para quem não tem imagem
```

> [!NOTE]
> `conteudo:indices` atualiza a sidebar e as listas A–Z. A tabela do README só é regenerada se existir uma linha `## Lista de Santos e Beatos`; sem ela (caso desta versão), o README não é tocado.

## Índice completo

A lista A–Z não é duplicada neste arquivo. O índice canônico fica no próprio site:

- [Explorar o acervo](https://juninmd.github.io/santos-e-beatos/explorar) — filtros por tipo, tema e século.
- [Lista de santos](https://juninmd.github.io/santos-e-beatos/santos/) — 217 entradas.
- [Lista de beatos](https://juninmd.github.io/santos-e-beatos/beatos/) — 202 entradas.

## CI, guardrails e publicação

Os guardrails de qualidade e segurança reaproveitam os reusable workflows do [juninmd/base-actions](https://github.com/juninmd/base-actions) referenciados por `@main`. As actions de terceiros usadas no deploy são fixadas por SHA de commit, e os workflows declaram `permissions`, `timeout-minutes` nos jobs com runner e `concurrency` nos fluxos de PR.

| Workflow | O que faz |
|---|---|
| `pages.yml` | `npm ci`, `npm test`, build e deploy no GitHub Pages (push em `master`) |
| `validate.yml` | `reusable-validate.yml`: validação de pull requests e pushes |
| `security.yml` | `reusable-security-scan.yml`: varredura de segredos no histórico git |
| `sast.yml` | `reusable-sast.yml`: análise estática com Semgrep, em modo informativo |
| `comments-scan.yml` | `reusable-comments-scan.yml`: varredura de segredos em issues, PRs, reviews e comentários, disparada por eventos e `workflow_dispatch` (sem cron) |
| `release-drafter.yml` | `reusable-release-drafter.yml`: atualiza o rascunho de release e aplica labels conforme PRs |

## Licença

[CC0-1.0](LICENSE).
