<template>
  <section class="santinho">
    <div class="previa">
      <div class="moldura sb-card">
        <canvas ref="canvas" :width="LARGURA" :height="ALTURA" :aria-label="`Santinho de ${santo?.title || 'um santo'}`" role="img"></canvas>
        <p v-if="!pronto" class="carregando" role="status">Preparando o santinho…</p>
      </div>
    </div>
    <aside class="painel">
      <p class="sb-eyebrow">Gerar e compartilhar</p>
      <h2>Um santinho para <em>levar no bolso</em></h2>
      <p class="dica">Escolha qualquer uma das {{ total }} vidas do acervo. O arquivo sai em PNG (1080 × 1350), com retrato, frase e festa litúrgica.</p>
      <SeletorSanto :atual="santo" @escolher="escolher" />
      <div class="acoes">
        <button type="button" class="sb-btn" :disabled="!pronto || baixando" @click="baixar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16" /></svg>
          {{ baixando ? 'Gerando…' : 'Baixar PNG' }}
        </button>
        <button type="button" class="sb-btn ghost" @click="compartilhar">{{ copiado ? 'Link copiado' : 'Copiar link' }}</button>
        <button type="button" class="sb-btn ghost" @click="sortear">Sortear outra vida</button>
      </div>
      <p v-if="santo" class="biografia"><a :href="link(santo.url)">Ler a biografia de {{ santo.title }} →</a></p>
      <p class="status" role="status">{{ aviso }}</p>
    </aside>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch, nextTick } from 'vue'
import { inBrowser } from 'vitepress'
import { data } from '../../saints.data.js'
import { link, resolverImagem, romano, rotuloTipo } from '../utils/saints.js'
import { ALTURA, LARGURA, dadosDoSantinho, lerSantoDaUrl, nomeArquivo, urlDoSantinho } from '../utils/cartao.js'
import { desenharCartao } from './cartao/desenharCartao.js'
import SeletorSanto from './cartao/SeletorSanto.vue'

const total = data.length
const canvas = ref(null)
const santo = ref(null)
const pronto = ref(false)
const baixando = ref(false)
const copiado = ref(false)
const aviso = ref('')
let desenho = 0, timer
const abrirImagem = (src) => new Promise((resolve) => {
  if (!src || typeof Image === 'undefined') return resolve(null)
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => resolve(img)
  img.onerror = () => resolve(null)
  img.src = src
})

async function desenhar() {
  const atual = santo.value
  const el = canvas.value
  if (!atual || !el || typeof el.getContext !== 'function') return
  const token = ++desenho
  const ctx = el.getContext('2d')
  if (!ctx) return
  const img = await abrirImagem(resolverImagem(atual.image))
  if (token !== desenho) return
  const cartao = dadosDoSantinho(atual, { tipo: rotuloTipo(atual), seculo: atual.century ? romano(atual.century) : '' })
  desenharCartao(ctx, cartao, img)
  pronto.value = true
}

const escolher = (s) => {
  if (!s || s.url === santo.value?.url) return
  santo.value = s
  pronto.value = false
  copiado.value = false
  aviso.value = ''
  if (inBrowser) history.replaceState(history.state, '', `${location.pathname}${urlDoSantinho(s)}`)
}

const sortear = () => {
  if (total < 2) return
  let i = Math.floor(Math.random() * total)
  if (data[i].url === santo.value?.url) i = (i + 1) % total
  escolher(data[i])
}

const baixar = () => {
  const el = canvas.value
  if (!el || !santo.value || baixando.value) return
  baixando.value = true
  try {
    el.toBlob((blob) => {
      baixando.value = false
      if (!blob) { aviso.value = 'Não foi possível gerar a imagem neste navegador.'; return }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = nomeArquivo(santo.value)
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      aviso.value = 'Santinho baixado em PNG.'
    }, 'image/png')
  } catch {
    baixando.value = false
    aviso.value = 'Não foi possível gerar a imagem neste navegador.'
  }
}

async function compartilhar() {
  if (!inBrowser) return
  try {
    if (navigator.share) {
      await navigator.share({ title: `Santinho de ${santo.value?.title || 'santo'}`, url: location.href })
      return
    }
    await navigator.clipboard.writeText(location.href)
    copiado.value = true
    aviso.value = 'Link do santinho copiado.'
    clearTimeout(timer)
    timer = setTimeout(() => { copiado.value = false }, 2200)
  } catch { /* pessoa cancelou ou o navegador bloqueou a área de transferência */ }
}

watch(santo, () => nextTick(desenhar))
onMounted(() => {
  if (!inBrowser || !data.length) return
  const hoje = new Date()
  const diaDoAno = Math.floor((hoje - new Date(hoje.getFullYear(), 0, 0)) / 86400000)
  santo.value = lerSantoDaUrl(location.search, data) || data[diaDoAno % data.length]
})
onBeforeUnmount(() => { desenho += 1; clearTimeout(timer) })
</script>

<style scoped>
.santinho { display: flex; flex-wrap: wrap; gap: 36px; align-items: start; padding-bottom: 64px; }
.previa { flex: 1 1 360px; min-width: 0; display: grid; place-items: center; }
.moldura { position: relative; width: min(100%, 430px); padding: 12px; background: var(--sb-surface); }
.moldura canvas { display: block; width: 100%; height: auto; border-radius: 18px; aspect-ratio: 4 / 5; background: #0b0a1a; }
.carregando { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; color: var(--sb-gold); font: 500 14px var(--sb-ui); }
.painel { flex: 1 1 360px; min-width: 0; }
h2 { margin: 10px 0 0; font: 600 clamp(34px, 4vw, 50px) / 1.05 var(--sb-display); color: var(--sb-text); }
h2 em { color: var(--sb-gold); }
.dica { margin: 14px 0 24px; color: var(--sb-muted); font: 400 15px / 1.6 var(--sb-ui); }
.acoes { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
.sb-btn:disabled { opacity: 0.5; cursor: wait; transform: none; }
.biografia { margin: 18px 0 0; font: 600 14px var(--sb-ui); }
.biografia a { color: var(--sb-gold); text-decoration: none; }
.biografia a:hover { text-decoration: underline; }
.status { min-height: 20px; margin: 14px 0 0; font: 500 13px var(--sb-ui); color: var(--sb-gold); }
@media (max-width: 767px) { .acoes > * { flex: 1 1 100%; } }
</style>
