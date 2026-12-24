<template>
  <section class="resumo sb-card" aria-labelledby="resumo-titulo">
    <div class="anel" :style="{ '--p': resumo.percentual }" role="img" :aria-label="`${resumo.percentual}% do acervo lido`">
      <div class="centro"><strong>{{ resumo.percentual }}%</strong><span>lido</span></div>
    </div>
    <div class="txt">
      <p class="sb-eyebrow">Sua jornada</p>
      <h2 id="resumo-titulo">{{ resumo.lidas }} de {{ resumo.total }} biografias lidas</h2>
      <p class="sub">Faltam {{ resumo.restantes }} {{ resumo.restantes === 1 ? 'história' : 'histórias' }} para completar o acervo.</p>
      <div class="tipos">
        <div v-for="(v, k) in resumo.porTipo" :key="k" class="tipo">
          <span class="rot">{{ k === 'santo' ? 'Santos' : 'Beatos' }} <b>{{ v.lidas }}/{{ v.total }}</b></span>
          <div class="barra" role="progressbar" :aria-label="`${k === 'santo' ? 'Santos' : 'Beatos'} lidos`" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="v.total ? Math.round((v.lidas / v.total) * 100) : 0">
            <span :style="{ width: `${v.total ? Math.round((v.lidas / v.total) * 100) : 0}%` }"></span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({ resumo: { type: Object, required: true } })
</script>

<style scoped>
.resumo { display: flex; flex-wrap: wrap; align-items: center; gap: 28px; padding: 28px; }
.anel {
  --p: 0; flex: none; width: 148px; height: 148px; border-radius: 999px; display: grid; place-items: center;
  background: conic-gradient(var(--sb-gold) calc(var(--p) * 1%), var(--vp-c-brand-soft) 0);
}
.centro { width: 112px; height: 112px; border-radius: 999px; background: var(--sb-surface); display: grid; place-content: center; text-align: center; }
.centro strong { font: 600 34px / 1 var(--sb-display); color: var(--sb-text); }
.centro span { margin-top: 4px; font: 500 10px var(--sb-caps); letter-spacing: 0.18em; text-transform: uppercase; color: var(--sb-gold); }
.txt { flex: 1 1 320px; min-width: 0; }
h2 { margin: 6px 0 0; font: 600 clamp(28px, 3.4vw, 42px) / 1.05 var(--sb-display); color: var(--sb-text); }
.sub { margin: 8px 0 18px; font: 400 15px var(--sb-ui); color: var(--sb-muted); }
.tipos { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
.rot { display: flex; justify-content: space-between; gap: 8px; font: 500 13px var(--sb-ui); color: var(--sb-muted); }
.rot b { color: var(--sb-gold); }
.barra { height: 8px; margin-top: 8px; border-radius: 999px; background: var(--vp-c-brand-soft); overflow: hidden; }
.barra span { display: block; height: 100%; border-radius: inherit; background: var(--sb-cta); transition: width 0.5s var(--sb-ease); }
</style>
