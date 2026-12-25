<template>
  <div class="seletor">
    <label for="cartao-busca">Escolha um santo ou beato</label>
    <div class="campo">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input id="cartao-busca" v-model="q" type="search" autocomplete="off" role="combobox"
        :placeholder="atual ? atual.title : 'Ex.: Francisco de Assis, Teresa, Carlo…'"
        :aria-expanded="aberto" aria-controls="cartao-opcoes" :aria-activedescendant="ativo >= 0 ? `cartao-op-${ativo}` : undefined"
        @focus="aberto = true" @input="ativo = 0" @blur="fechar"
        @keydown.down.prevent="mover(1)" @keydown.up.prevent="mover(-1)"
        @keydown.enter.prevent="confirmar" @keydown.esc.prevent="aberto = false" />
    </div>
    <ul v-if="aberto && resultados.length" id="cartao-opcoes" class="opcoes" role="listbox" aria-label="Santos e beatos">
      <li v-for="(s, i) in resultados" :key="s.url" :id="`cartao-op-${i}`" role="option" :aria-selected="i === ativo">
        <button type="button" :class="{ ativo: i === ativo }" @mousedown.prevent @mouseenter="ativo = i" @click="escolher(s)">
          <span class="nome">{{ s.title }}</span>
          <span class="meta">{{ rotuloTipo(s) }}<template v-if="s.feastDay"> · {{ s.feastDay }}</template></span>
        </button>
      </li>
    </ul>
    <p v-else-if="aberto" class="vazio" role="status">Nenhuma vida encontrada para “{{ q }}”.</p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { data } from '../../../saints.data.js'
import { normalizar, rotuloTipo } from '../../utils/saints.js'

const props = defineProps({ atual: { type: Object, default: null } })
const emit = defineEmits(['escolher'])

const q = ref('')
const aberto = ref(false)
const ativo = ref(0)
let timeout

const resultados = computed(() => {
  const termo = normalizar(q.value.trim())
  if (!termo) return data.slice(0, 8)
  return data
    .filter((s) => normalizar(`${s.title} ${s.birth} ${s.death} ${s.feastDay}`).includes(termo))
    .slice(0, 8)
})

const mover = (passo) => {
  const n = resultados.value.length
  if (!n) return
  aberto.value = true
  ativo.value = (ativo.value + passo + n) % n
}

const escolher = (santo) => {
  emit('escolher', santo)
  q.value = ''
  aberto.value = false
  ativo.value = 0
}

const confirmar = () => {
  const alvo = resultados.value[ativo.value]
  if (alvo) escolher(alvo)
}

const fechar = () => {
  clearTimeout(timeout)
  timeout = setTimeout(() => { aberto.value = false }, 120)
}

defineExpose({ q, aberto })
</script>

<style scoped>
.seletor { position: relative; }
label { display: block; margin-bottom: 8px; font: 500 11px var(--sb-caps); letter-spacing: 0.18em; text-transform: uppercase; color: var(--sb-gold); }
.campo {
  display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 16px;
  border-radius: 16px; border: 1px solid var(--sb-line); background: var(--sb-surface); color: var(--sb-gold);
}
.campo:focus-within { border-color: var(--sb-gold); box-shadow: 0 0 0 4px var(--vp-c-brand-soft); }
input { flex: 1; min-width: 0; height: 50px; border: 0; outline: 0; background: transparent; color: var(--sb-text); font: 500 15px var(--sb-ui); }
input::placeholder { color: var(--sb-muted); }
.opcoes {
  position: absolute; z-index: 20; left: 0; right: 0; top: calc(100% + 8px); max-height: 320px; overflow-y: auto;
  margin: 0; padding: 6px; list-style: none; border-radius: 18px; border: 1px solid var(--sb-line);
  background: var(--sb-surface-2); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
}
.opcoes button {
  width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 12px;
  border: 0; border-radius: 12px; background: transparent; color: var(--sb-text); text-align: left; cursor: pointer;
}
.opcoes button.ativo, .opcoes button:hover { background: var(--vp-c-brand-soft); }
.nome { font: 600 15px var(--sb-ui); }
.meta { font: 400 12px var(--sb-ui); color: var(--sb-muted); }
.vazio { position: absolute; z-index: 20; left: 0; right: 0; top: calc(100% + 8px); margin: 0; padding: 14px 16px; border-radius: 16px; border: 1px solid var(--sb-line); background: var(--sb-surface-2); color: var(--sb-muted); font: 400 14px var(--sb-ui); }
</style>
