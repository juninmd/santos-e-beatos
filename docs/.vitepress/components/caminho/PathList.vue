<template>
  <article v-for="s in itens" :key="s.url" class="item sb-card">
    <div class="foto"><SaintPortrait :saint="s" /></div>
    <div class="txt">
      <h3><a :href="link(s.url)">{{ s.title }}</a></h3>
      <p v-if="s.feastDay" class="meta">Festa · {{ s.feastDay }}</p>
      <button type="button" class="acao" @click="emit('alternar', s.url)"
        :aria-label="`${modo === 'lidas' ? 'Desmarcar' : 'Marcar como lida'}: ${s.title}`">
        {{ modo === 'lidas' ? 'Desmarcar' : 'Marcar como lida' }}
      </button>
    </div>
  </article>
</template>

<script setup>
import { link } from '../../utils/saints.js'
import SaintPortrait from '../SaintPortrait.vue'

defineProps({
  itens: { type: Array, default: () => [] },
  modo: { type: String, default: 'lidas' }
})
const emit = defineEmits(['alternar'])
</script>

<style scoped>
.item { display: flex; flex-direction: column; overflow: hidden; }
.foto { height: 170px; }
.txt { display: flex; flex-direction: column; flex: 1; gap: 6px; padding: 14px 16px 16px; }
h3 { margin: 0; font: 600 20px / 1.1 var(--sb-display); }
h3 a { color: var(--sb-text); text-decoration: none; }
h3 a:hover { color: var(--sb-gold); }
.meta { margin: 0; font: 500 12px var(--sb-ui); color: var(--sb-gold); }
.acao {
  margin-top: auto; align-self: flex-start; min-height: 40px; padding: 0; border: 0; background: none;
  color: var(--sb-muted); font: 500 13px var(--sb-ui); cursor: pointer; text-decoration: underline;
  text-underline-offset: 3px;
}
.acao:hover { color: var(--sb-gold); }
</style>
