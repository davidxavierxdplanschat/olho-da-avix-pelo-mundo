<script setup>
import { AVIX_SHORTCUTS } from '../../firstRunExperience.js';
import { storeToRefs } from 'pinia';
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import UiButton from '../kit/UiButton.vue';
import UiCheckbox from '../kit/UiCheckbox.vue';
import UiDialogHeader from '../kit/UiDialogHeader.vue';
import UiIcon from '../kit/UiIcon.vue';
import { followSelectorRootClass } from '../rail/rootClass.js';
import { useFirstRunStore } from '../stores/firstRun.js';

// While the launcher is on the page, `launcher-shown` is on the page root
// (src/ui/rail/rootClass.js; first-run.css reads it). It follows the element
// itself, so a launcher removed by anything, not only this view, clears it.
let stopLauncherClass = null;
onMounted(() => {
  stopLauncherClass = followSelectorRootClass(
    document,
    'launcher-shown',
    '#first-run-launcher',
    '#first-run-launcher',
  );
});
onBeforeUnmount(() => stopLauncherClass?.());

// The launcher initFirstRunExperience presents, and the controls it connects.
const { launcher, controls } = storeToRefs(useFirstRunStore());

// The suppress box's hook and the close button's, each as one object, so
// neither is rendered again with every render of the welcome.
const suppressBoxAttrs = { 'data-first-run-suppress': '' };
const closeAttrs = { 'data-first-run-dismiss': '' };

const selected = ref(null);
const city = ref('');
const origin = ref('');
const questions = {
  flights: 'De onde para onde?',
  'weather-radar': 'Onde você quer ver o clima?',
  traffic: 'Em qual cidade quer ver o trânsito?',
  news: 'De qual lugar quer ver notícias?',
};

async function selectCard(item) {
  if (launcher.value?.busy === 'true') return;
  const previous = selected.value;
  selected.value = item;
  controls.value?.clearStatus();
  await nextTick();
  controls.value?.refreshLayout();
  const focus = item ? '#avix-places input' : `[data-first-run-choice="${previous.id}"]`;
  document.querySelector(focus)?.focus();
}

function submitPlaces() {
  controls.value?.choose(selected.value.id, { city: city.value, origin: origin.value });
}

function onPrimary(event) {
  if (launcher.value?.busy === 'true' || launcher.value?.closing) return;
  if (event?.detail > 1) return;
  if (!selected.value) controls.value?.choose('explore');
}

function onPrimaryKeydown(event) {
  if (event.repeat) event.preventDefault();
}

// A refused save puts the box back where the stored preference is.
function onSuppress(event) {
  const box = event.currentTarget;
  if (controls.value?.suppress(box.checked) === false) box.checked = !box.checked;
}
</script>

<template>
  <!-- Tints the globe behind the card; click-through, so the card stays non-modal. -->
  <div v-if="!launcher?.removed && launcher?.shown" class="first-run-backdrop" :class="{ visible: launcher?.visible }" aria-hidden="true"></div>
  <aside
    v-if="!launcher?.removed"
    id="first-run-launcher"
    class="ui-dialog-frame"
    role="dialog"
    aria-labelledby="first-run-title"
    aria-describedby="first-run-description"
    tabindex="-1"
    :class="{ visible: launcher?.visible }"
    :hidden="!launcher?.shown"
    :aria-hidden="launcher?.closing ? 'true' : undefined"
    :aria-busy="launcher?.busy ?? undefined"
    :data-state="launcher?.state ?? undefined"
  >
    <div class="first-run-hero" role="img" aria-label="Avix apresentando o globo terrestre"></div>
    <UiDialogHeader
      title-id="first-run-title"
      close-label="Fechar"
      :close-attrs="closeAttrs"
      @close="controls?.dismiss()"
    ><img src="/avix-logo-3d.webp" alt="Olho da Avix pelo Mundo" /></UiDialogHeader>
    <div class="first-run-choices ui-scroll" :data-scrollable="launcher?.scrollable ?? undefined">
      <p v-if="!selected" class="avix-slogan">Enxergando o melhor do mundo para você.</p>
      <p v-if="!selected" id="first-run-description">Olá, eu sou a Avix! Escolha um lugar no mapa para ver imagens das ruas e acompanhar tempestades. Use dados públicos e reais para planejar seu dia e suas viagens.</p>
      <form v-if="selected" id="avix-places" @submit.prevent="submitPlaces">
        <h3 id="first-run-description">{{ questions[selected.id] }}</h3>
        <p v-if="selected.id === 'flights'">Vamos da origem ao destino no mapa. Você verá todos os voos da região.</p>
        <label v-if="selected.id === 'flights'">Cidade de origem
          <input v-model.trim="origin" name="origin" placeholder="Ex. São Paulo" required maxlength="100" :readonly="launcher?.busy === 'true'" />
        </label>
        <label>{{ selected.id === 'flights' ? 'Cidade de destino' : 'Cidade ou lugar' }}
          <input v-model.trim="city" name="city" placeholder="Ex. Recife" required maxlength="100" :readonly="launcher?.busy === 'true'" />
        </label>
        <button type="button" :disabled="launcher?.busy === 'true'" @click="selectCard(null)">← Voltar aos cartões</button>
      </form>
      <div v-else class="first-run-tips">
        <button
          v-for="item in AVIX_SHORTCUTS"
          :key="item.id"
          type="button"
          class="first-run-tip"
          :data-first-run-choice="item.id"
          :aria-disabled="String(launcher?.busy === 'true')"
          @keydown.enter="onPrimaryKeydown"
          @click="selectCard(item)"
        >
          <UiIcon :name="item.icon" :size="25" />
          <strong>{{ item.title }}</strong>
          <small>{{ item.hint }}</small>
        </button>
      </div>
    </div>
    <div class="ui-dialog-footer first-run-footer">
      <UiCheckbox :model-value="launcher?.suppressed" class="first-run-suppress" :input-attrs="suppressBoxAttrs" @change="onSuppress">
        <span>Não mostrar novamente</span>
      </UiCheckbox>
      <!-- The status line: empty until a mission or storage refusal reports a
           note. It sits in the footer row, so it never changes the card's
           height. -->
      <p class="first-run-note" data-first-run-status role="status" aria-live="polite">{{ launcher?.status ?? '' }}</p>
      <UiButton
        class="first-run-enter"
        variant="primary"
        size="regular"
        :type="selected ? 'submit' : 'button'"
        :form="selected ? 'avix-places' : undefined"
        data-first-run-choice="explore"
        data-first-run-primary
        aria-describedby="first-run-title first-run-description"
        :aria-disabled="String(launcher?.busy === 'true')"
        @keydown.enter="onPrimaryKeydown"
        @click="onPrimary"
      >
        {{ selected ? 'Ver no mapa' : 'Entrar com a Avix' }} <UiIcon name="arrow_forward" :size="null" />
      </UiButton>
    </div>
  </aside>
</template>
