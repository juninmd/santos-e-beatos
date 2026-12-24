<template>
  <section class="quiz" aria-labelledby="quiz-titulo">
    <p id="quiz-titulo" class="sb-sr">Quiz sobre os santos e beatos do acervo</p>
    <div v-if="!pronto" class="carregando sb-card" aria-live="polite">Preparando as perguntas…</div>
    <QuizResult v-else-if="finalizado" :acertos="acertos" :total="perguntas.length" @reiniciar="reiniciar" />
    <template v-else-if="atual">
      <div class="topo">
        <span class="contagem">Pergunta {{ indice + 1 }} de {{ perguntas.length }}</span>
        <span class="placar">{{ acertos }} {{ acertos === 1 ? 'acerto' : 'acertos' }}</span>
      </div>
      <div class="trilha" aria-hidden="true"><span :style="{ width: `${progresso}%` }"></span></div>
      <QuizQuestion :key="atual.id" :questao="atual" :respondida="escolhida" @responder="responder" />
      <div v-if="escolhida !== null" class="rodape">
        <p class="feedback" role="status" :class="acertou ? 'ok' : 'erro'">
          {{ acertou ? 'Resposta certa!' : `A resposta certa é: ${atual.alternativas[atual.correta]}` }}
        </p>
        <a class="sb-btn ghost" :href="link(atual.santo.url)">Conhecer {{ atual.santo.title }}</a>
        <button type="button" class="sb-btn" @click="avancar">
          {{ indice + 1 < perguntas.length ? 'Próxima pergunta' : 'Ver resultado' }}
        </button>
      </div>
    </template>
    <div v-else class="vazio sb-card">Não foi possível montar o quiz com o acervo atual.</div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { inBrowser } from 'vitepress'
import { data } from '../../saints.data.js'
import { link } from '../utils/saints.js'
import { gerarPerguntas, lerSementeDaUrl } from '../utils/quiz.js'
import QuizQuestion from './quiz/QuizQuestion.vue'
import QuizResult from './quiz/QuizResult.vue'

const TOTAL = 8
const perguntas = ref([])
const indice = ref(0)
const escolhida = ref(null)
const acertos = ref(0)
const finalizado = ref(false)
const pronto = ref(false)

const atual = computed(() => perguntas.value[indice.value] || null)
const acertou = computed(() => escolhida.value !== null && !!atual.value && escolhida.value === atual.value.correta)
const progresso = computed(() => (perguntas.value.length ? ((indice.value + 1) / perguntas.value.length) * 100 : 0))

const novaSemente = () => (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0

const carregar = (semente) => {
  perguntas.value = gerarPerguntas(data, { total: TOTAL, semente })
  indice.value = 0
  escolhida.value = null
  acertos.value = 0
  finalizado.value = false
  pronto.value = true
  if (!inBrowser) return
  const params = new URLSearchParams(location.search)
  params.set('semente', String(semente))
  history.replaceState(history.state, '', `${location.pathname}?${params}${location.hash}`)
}

const reiniciar = () => carregar(novaSemente())
const responder = (i) => {
  if (escolhida.value !== null || !atual.value) return
  escolhida.value = i
  if (i === atual.value.correta) acertos.value += 1
}
const avancar = () => {
  if (indice.value + 1 < perguntas.value.length) {
    indice.value += 1
    escolhida.value = null
  } else {
    finalizado.value = true
  }
}

onMounted(() => {
  if (inBrowser) carregar(lerSementeDaUrl(location.search) ?? novaSemente())
})
</script>

<style scoped>
.quiz { padding-top: 8px; padding-bottom: 64px; }
.topo { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; }
.contagem { font: 500 13px var(--sb-caps); letter-spacing: 0.18em; text-transform: uppercase; color: var(--sb-gold); }
.placar { font: 500 14px var(--sb-ui); color: var(--sb-muted); }
.trilha { height: 6px; margin-top: 12px; border-radius: 999px; background: var(--sb-surface); overflow: hidden; }
.trilha span { display: block; height: 100%; border-radius: inherit; background: var(--sb-cta); transition: width 0.4s var(--sb-ease); }
.rodape { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 20px; }
.feedback { flex: 1 1 240px; margin: 0; font: 600 15px var(--sb-ui); }
.feedback.ok { color: var(--sb-gold); }
.feedback.erro { color: var(--sb-accent); }
.carregando, .vazio { margin-top: 20px; padding: 40px; color: var(--sb-muted); font: 400 16px var(--sb-ui); text-align: center; }
@media (max-width: 640px) { .rodape { align-items: stretch; } .rodape > * { flex: 1 1 100%; } }
</style>
