<template>
  <article class="pergunta sb-card">
    <h2>{{ questao.pergunta }}</h2>
    <div class="opcoes" role="group" aria-label="Alternativas">
      <button v-for="(alt, i) in questao.alternativas" :key="alt" type="button" class="opcao"
        :class="estado(i)" :disabled="respondida !== null" :aria-pressed="respondida === i"
        @click="emit('responder', i)">
        <span class="letra" aria-hidden="true">{{ LETRAS[i] }}</span>
        <span class="texto">{{ alt }}</span>
        <span v-if="respondida !== null && i === questao.correta" class="marca" aria-hidden="true">✓</span>
        <span v-else-if="respondida === i" class="marca" aria-hidden="true">✕</span>
      </button>
    </div>
    <p v-if="respondida !== null" class="explicacao">{{ questao.explicacao }}</p>
  </article>
</template>

<script setup>
const props = defineProps({
  questao: { type: Object, required: true },
  respondida: { type: Number, default: null }
})
const emit = defineEmits(['responder'])
const LETRAS = ['A', 'B', 'C', 'D']

const estado = (i) => {
  if (props.respondida === null) return ''
  if (i === props.questao.correta) return 'correta'
  if (i === props.respondida) return 'errada'
  return 'apagada'
}
</script>

<style scoped>
.pergunta { padding: clamp(24px, 4vw, 40px); margin-top: 20px; }
h2 { margin: 0 0 24px; font: 600 clamp(26px, 3.2vw, 38px) / 1.15 var(--sb-display); color: var(--sb-text); }
.opcoes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.opcao {
  display: flex; align-items: center; gap: 12px; min-height: 62px; padding: 12px 16px;
  border-radius: 16px; border: 1px solid var(--sb-line); background: var(--sb-surface-2);
  color: var(--sb-text); text-align: left; font: 500 15px / 1.35 var(--sb-ui); cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.2s var(--sb-ease), opacity 0.2s;
}
.opcao:hover:not(:disabled) { border-color: var(--sb-gold); transform: translateY(-2px); }
.opcao:focus-visible { outline: 2px solid var(--sb-gold); outline-offset: 2px; }
.opcao:disabled { cursor: default; }
.letra {
  width: 30px; height: 30px; flex: none; display: grid; place-items: center; border-radius: 999px;
  background: var(--vp-c-brand-soft); color: var(--sb-gold); font: 600 13px var(--sb-ui);
}
.texto { flex: 1; }
.marca { font: 700 16px var(--sb-ui); }
.correta { border-color: var(--sb-gold); background: color-mix(in srgb, var(--sb-gold) 14%, var(--sb-surface-2)); }
.errada { border-color: var(--sb-accent); background: color-mix(in srgb, var(--sb-accent) 12%, var(--sb-surface-2)); }
.apagada { opacity: 0.55; }
.explicacao { margin: 20px 0 0; padding-top: 16px; border-top: 1px solid var(--sb-line); color: var(--sb-muted); font: 400 15px / 1.6 var(--sb-ui); }
@media (max-width: 640px) { .opcoes { grid-template-columns: 1fr; } }
</style>
