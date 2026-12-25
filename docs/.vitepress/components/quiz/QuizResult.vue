<template>
  <article class="resultado sb-card">
    <p class="sb-eyebrow">Resultado</p>
    <p class="placar"><strong>{{ acertos }}</strong> de {{ total }}</p>
    <h2>{{ faixa.titulo }}</h2>
    <p class="texto">{{ faixa.texto }}</p>
    <div class="acoes">
      <button type="button" class="sb-btn" @click="emit('reiniciar')">Jogar novamente</button>
      <a class="sb-btn ghost" :href="link('/explorar')">Explorar o acervo</a>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { link } from '../../utils/saints.js'

const props = defineProps({ acertos: { type: Number, required: true }, total: { type: Number, required: true } })
const emit = defineEmits(['reiniciar'])

const FAIXAS = [
  { min: 1, titulo: 'Luz plena', texto: 'Você conhece o acervo de cor. Que tal ajudar alguém a descobrir essas vidas?' },
  { min: 0.75, titulo: 'Boa memória', texto: 'Quase perfeito. Uma passada pelas biografias e o placar fecha.' },
  { min: 0.5, titulo: 'Quase lá', texto: 'Você já reconhece boa parte dessa história. Continue explorando.' },
  { min: 0, titulo: 'Hora de explorar', texto: 'Cada erro é um convite para conhecer uma vida nova.' }
]

const faixa = computed(() => {
  const proporcao = props.total ? props.acertos / props.total : 0
  return FAIXAS.find((f) => proporcao >= f.min) || FAIXAS[FAIXAS.length - 1]
})
</script>

<style scoped>
.resultado { margin-top: 20px; padding: clamp(28px, 5vw, 56px); text-align: center; }
.placar { margin: 14px 0 4px; font: 500 20px var(--sb-ui); color: var(--sb-muted); }
.placar strong { font: 600 clamp(56px, 9vw, 96px) / 1 var(--sb-display); color: var(--sb-gold); }
h2 { margin: 8px 0 12px; font: 600 clamp(32px, 4vw, 48px) / 1.05 var(--sb-display); color: var(--sb-text); }
.texto { max-width: 520px; margin: 0 auto 28px; color: var(--sb-muted); font: 400 16px / 1.6 var(--sb-ui); }
.acoes { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
</style>
