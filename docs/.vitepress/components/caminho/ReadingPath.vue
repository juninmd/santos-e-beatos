<template>
  <section class="caminho sb-wrap">
    <template v-if="resumo.lidas">
      <ProgressSummary :resumo="resumo" />
      <div class="cab">
        <div>
          <p class="sb-eyebrow">Lidas recentemente</p>
          <h2 class="sb-title">Suas <em>histórias</em></h2>
        </div>
        <button v-if="!confirmando" type="button" class="sb-btn ghost" @click="confirmando = true">Limpar progresso</button>
        <div v-else class="confirma" role="group" aria-label="Confirmar limpeza">
          <span>Apagar todo o progresso?</span>
          <button type="button" class="sb-btn" @click="limparTudo">Sim, limpar</button>
          <button type="button" class="sb-btn ghost" @click="confirmando = false">Cancelar</button>
        </div>
      </div>
      <div class="grade"><PathList :itens="visiveis" modo="lidas" @alternar="alternar" /></div>
      <div v-if="ultimas.length > limite" class="mais">
        <button type="button" class="sb-btn ghost" @click="limite += 12">Mostrar mais ({{ ultimas.length - limite }})</button>
      </div>
    </template>
    <template v-else>
      <div class="vazio sb-card">
        <p class="sb-eyebrow">Comece por uma história</p>
        <h2>Ainda não há leituras marcadas</h2>
        <p>Abra uma biografia e toque em “Marcar como lida”. Seu progresso fica salvo só neste navegador.</p>
        <a class="sb-btn" :href="link('/explorar')">Explorar o acervo</a>
      </div>
      <div class="sugestoes">
        <p class="sb-eyebrow">Sugestões para começar</p>
        <div class="grade"><PathList :itens="sugestoes" modo="sugestoes" @alternar="alternar" /></div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { data } from '../../../saints.data.js'
import { link } from '../../utils/saints.js'
import { resumoProgresso, sugestoesLeitura, ultimasLidas, useCaminho } from '../../utils/caminho.js'
import ProgressSummary from './ProgressSummary.vue'
import PathList from './PathList.vue'

const { lidas, alternar, limpar } = useCaminho()
const limite = ref(12)
const confirmando = ref(false)

const resumo = computed(() => resumoProgresso(data, lidas.value))
const ultimas = computed(() => ultimasLidas(data, lidas.value))
const visiveis = computed(() => ultimas.value.slice(0, limite.value))
const sugestoes = computed(() => sugestoesLeitura(data, lidas.value, 4))

watch(lidas, () => { limite.value = 12; confirmando.value = false }, { deep: true })
const limparTudo = () => { limpar(); confirmando.value = false }
</script>

<style scoped>
.caminho { padding-top: 8px; padding-bottom: 64px; }
.cab { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin: 44px 0 20px; }
.confirma { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font: 500 14px var(--sb-ui); color: var(--sb-text); }
.grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; }
.mais { display: flex; justify-content: center; margin-top: 28px; }
.vazio { padding: 36px 32px; }
.vazio h2 { margin: 8px 0 10px; font: 600 clamp(30px, 4vw, 44px) / 1.05 var(--sb-display); color: var(--sb-text); }
.vazio p:not(.sb-eyebrow) { max-width: 520px; margin: 0 0 22px; font: 400 16px / 1.6 var(--sb-ui); color: var(--sb-muted); }
.sugestoes { margin-top: 40px; }
.sugestoes > .sb-eyebrow { margin-bottom: 16px; }
</style>
