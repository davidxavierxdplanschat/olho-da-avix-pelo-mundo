<script setup>
import { useAvixMode, demoLayers, demoSky } from '../../stores/avixMode.js';
import { useDisplayStore } from '../../stores/display.js';
import { CONTEXT_SHOW_VIEW_EVENT } from '../../contextEvents.js';
import { vRootClass } from '../../rail/rootClass.js';
import UiButton from '../../kit/UiButton.vue';
import UiIcon from '../../kit/UiIcon.vue';

const mode = useAvixMode();
const display = useDisplayStore();
function news() {
  mode.localNews();
  window.dispatchEvent(new CustomEvent(CONTEXT_SHOW_VIEW_EVENT, { detail: { list: 'news' } }));
}
</script>

<template>
  <div class="avix-mode" v-root-class="{ 'avix-demo': mode.demo }">
    <UiButton class="avix-switch" :label="mode.demo ? 'Abrir Avix Completa' : 'Voltar à Demo'" @click="mode.switchMode">
      <UiIcon :name="mode.demo ? 'dashboard' : 'public'" />
      {{ mode.demo ? 'Avix Completa' : 'Demo' }}
    </UiButton>
    <nav v-if="mode.demo" class="avix-tools" aria-label="Controles da Demo">
      <div class="avix-feeds">
        <UiButton v-for="item in demoLayers" :key="item.id" :data-avix-layer="item.id"
          :pressed="!!mode.layers[item.id]" @click="mode.toggle(item.id)">
          <UiIcon :name="item.icon" />{{ item.name }}
          <span class="avix-light" aria-hidden="true"></span>
        </UiButton>
      </div>
      <div v-if="display.sky" class="avix-sky">
        <UiButton v-for="item in demoSky" :key="item.id" :title="item.name"
          :pressed="display.sky.switches[item.id]" :data-avix-sky="item.id" @click="mode.toggle(item.id)">
          <UiIcon :name="item.icon" />{{ item.name }}
        </UiButton>
      </div>
      <UiButton v-if="mode.layers.news" class="avix-news" @click="news">
        Ler notícias do lugar <UiIcon name="arrow_forward" :size="15" />
      </UiButton>
    </nav>
  </div>
</template>
