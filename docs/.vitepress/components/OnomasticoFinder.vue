<template>
  <section class="ono" aria-labelledby="ono-titulo">
    <p id="ono-titulo" class="sb-sr">Escolha o dia e o mês do seu onomástico</p>
    <div class="controles sb-card">
      <div class="campo">
        <label for="ono-dia">Dia</label>
        <select id="ono-dia" v-model.number="dia">
          <option v-for="n in diasNoMes(mes)" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>
      <div class="campo">
        <label for="ono-mes">Mês</label>
        <select id="ono-mes" v-model.number="mes">
          <option v-for="(nome, i) in MESES" :key="nome" :value="i + 1">{{ nome }}</option>
        </select>
      </div>
      <div class="acoes">
        <button type="button" class="sb-btn ghost" @click="irParaHoje">Hoje</button>
        <button type="button" class="sb-btn ghost" @click="compartilhar">
          {{ copiado ? 'Link copiado' : 'Compartilhar data' }}
        </button>
      </div>
    </div>

    <p class="resumo" aria-live="polite">
      <template v-if="pronto">
        {{ santos.length }} {{ santos.length === 1 ? 'festa' : 'festas' }} em {{ formatarData(dia, mes) }}
        <span v-if="eHoje" class="hoje">· hoje</span>
      </template>
      <template v-else>Carregando o calendário…</template>
    </p>

    <TransitionGroup v-if="santos.length" tag="div" name="grade" class="grade">
      <SaintCard v-for="(s, i) in santos" :key="s.url" :saint="s" :style="{ '--d': `${(i % 12) * 0.04}s` }" />
    </TransitionGroup>
    <div v-else-if="pronto" class="vazio sb-card">
      <p class="sb-eyebrow">Nenhuma festa nesta data</p>
      <h2>O acervo ainda não tem um santo em {{ formatarData(dia, mes) }}</h2>
      <template v-if="proximo">
        <p>
          A próxima celebração é em {{ formatarData(proximo.dia, proximo.mes) }}
          ({{ proximo.distancia === 1 ? '1 dia' : `${proximo.distancia} dias` }} depois).
        </p>
        <button type="button" class="sb-btn" @click="irParaProximo">Ver essa data</button>
      </template>
      <p v-else>Ainda não há festas cadastradas no acervo.</p>
    </div>
  </section>
</template>

<script setup>
import { data } from '../../saints.data.js'
import { MESES, parseFesta } from '../utils/saints.js'
import { diasNoMes, formatarData } from '../utils/onomastico.js'
import { useOnomastico } from '../utils/useOnomastico.js'
import SaintCard from './explorer/SaintCard.vue'

const festas = data.flatMap((santo) => {
  const festa = parseFesta(santo.feastDay)
  return festa ? [{ santo, dia: festa.day, mes: festa.month + 1 }] : []
})

const {
  dia, mes, pronto, copiado, santos, proximo, eHoje,
  irParaHoje, irParaProximo, compartilhar
} = useOnomastico(festas)
</script>

<style scoped>
.ono { padding-top: 8px; padding-bottom: 64px; }
.controles { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px; padding: 20px 24px; }
.campo { display: flex; flex-direction: column; gap: 6px; min-width: 140px; }
.campo label { font: 500 11px var(--sb-caps); letter-spacing: 0.16em; text-transform: uppercase; color: var(--sb-gold); }
.campo select {
  min-height: 48px; padding: 0 14px; border-radius: 14px; background: var(--sb-surface-2);
  color: var(--sb-text); border: 1px solid var(--sb-line); font: 500 16px var(--sb-ui);
}
.campo select:focus-visible { outline: 2px solid var(--sb-gold); outline-offset: 2px; }
.acoes { display: flex; flex-wrap: wrap; gap: 10px; margin-left: auto; }
.resumo { margin: 24px 0 16px; font: 500 14px var(--sb-ui); color: var(--sb-muted); }
.hoje { color: var(--sb-gold); font-weight: 600; }
.grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 18px; }
.grade-enter-active { transition: opacity 0.4s var(--sb-ease), transform 0.4s var(--sb-ease); transition-delay: var(--d); }
.grade-enter-from { opacity: 0; transform: translateY(16px) scale(0.97); }
.grade-move { transition: transform 0.4s var(--sb-ease); }
.vazio { padding: 32px; margin-top: 8px; }
.vazio h2 { margin: 8px 0 12px; font: 600 clamp(28px, 3.6vw, 40px) / 1.1 var(--sb-display); color: var(--sb-text); }
.vazio p:not(.sb-eyebrow) { max-width: 560px; margin: 0 0 20px; color: var(--sb-muted); font: 400 16px / 1.6 var(--sb-ui); }
@media (max-width: 640px) { .acoes { margin-left: 0; width: 100%; } .campo { flex: 1 1 120px; } }
</style>
