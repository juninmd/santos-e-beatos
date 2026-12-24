<template>
  <section v-if="saint" class="status sb-card" :class="{ lida }" aria-labelledby="status-titulo">
    <div class="corpo">
      <p class="sb-eyebrow">Meu caminho de leitura</p>
      <p class="titulo" id="status-titulo">{{ lida ? 'Você já leu esta biografia' : 'Terminou de ler?' }}</p>
      <p class="resumo">{{ resumo.lidas }} de {{ resumo.total }} biografias lidas · {{ resumo.percentual }}%</p>
      <div class="barra" role="progressbar" aria-label="Progresso de leitura" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="resumo.percentual">
        <span :style="{ width: `${resumo.percentual}%` }"></span>
      </div>
    </div>
    <div class="acoes">
      <button type="button" class="sb-btn" :class="{ ghost: lida }" :aria-pressed="lida" @click="alternar(saint.url)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
        {{ lida ? 'Lida' : 'Marcar como lida' }}
      </button>
      <a :href="link('/caminho')" class="ver">Ver meu caminho →</a>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import { data } from '../../../saints.data.js'
import { link } from '../../utils/saints.js'
import { resumoProgresso, useCaminho } from '../../utils/caminho.js'

const { page } = useData()
const { lidas, eLida, alternar } = useCaminho()

const url = computed(() => '/' + page.value.relativePath.replace(/index\.md$/, ''))
const saint = computed(() => data.find((s) => s.url === url.value))
const lida = computed(() => !!saint.value && eLida(saint.value.url))
const resumo = computed(() => resumoProgresso(data, lidas.value))
</script>

<style scoped>
.status {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px;
  margin: 0 0 32px; padding: 24px 28px; background: var(--sb-surface);
}
.status.lida { border-color: var(--sb-gold); }
.corpo { flex: 1 1 320px; min-width: 0; }
.titulo { margin: 6px 0 4px; font: 600 clamp(26px, 3vw, 34px) / 1.1 var(--sb-display); color: var(--sb-text); }
.resumo { margin: 0; font: 500 14px var(--sb-ui); color: var(--sb-muted); }
.barra { height: 8px; margin-top: 12px; border-radius: 999px; background: var(--vp-c-brand-soft); overflow: hidden; }
.barra span { display: block; height: 100%; border-radius: inherit; background: var(--sb-cta); transition: width 0.5s var(--sb-ease); }
.acoes { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.ver { font: 600 14px var(--sb-ui); color: var(--sb-gold); text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; }
.ver:hover { text-decoration: underline; }
</style>
