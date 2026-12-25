// docs/.vitepress/theme/index.js
import { defineAsyncComponent } from 'vue'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import TextToSpeech from '../components/TextToSpeech.vue'
import MiracleMap from '../components/MiracleMap.vue'
import './style.css'

// Componentes pesados (grafo, mapa-múndi, catálogo) só carregam nas páginas que os usam.
const lazy = (carregar) => defineAsyncComponent(carregar)

export default {
  extends: DefaultTheme,
  Layout,
  async enhanceApp({ app }) {
    if (typeof window !== 'undefined') {
      import('leaflet/dist/leaflet.css')
    }
    app.component('TextToSpeech', TextToSpeech)
    app.component('MiracleMap', MiracleMap)
    app.component('SaintOfTheDay', lazy(() => import('../components/SaintOfTheDay.vue')))
    app.component('HomePage', lazy(() => import('../components/home/HomePage.vue')))
    app.component('PageHeader', lazy(() => import('../components/PageHeader.vue')))
    app.component('SaintsGraph', lazy(() => import('../components/SaintsGraph.vue')))
    app.component('SaintsExplorer', lazy(() => import('../components/SaintsExplorer.vue')))
    app.component('FeastCalendar', lazy(() => import('../components/FeastCalendar.vue')))
    app.component('WorldMap', lazy(() => import('../components/WorldMap.vue')))
    app.component('ReadingPath', lazy(() => import('../components/caminho/ReadingPath.vue')))
    app.component('OnomasticoFinder', lazy(() => import('../components/OnomasticoFinder.vue')))
    app.component('QuizLiturgico', lazy(() => import('../components/QuizLiturgico.vue')))
    app.component('CartaoSanto', lazy(() => import('../components/CartaoSanto.vue')))
  }
}
