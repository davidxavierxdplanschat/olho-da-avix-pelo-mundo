<script setup>
import { AVIX_SHORTCUTS } from '../../firstRunExperience.js';
import { storeToRefs } from 'pinia';
import { onBeforeUnmount, onMounted } from 'vue';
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

function onPrimary(event, choice = 'explore') {
  if (launcher.value?.busy === 'true' || launcher.value?.closing) return;
  if (event?.detail > 1) return;
  controls.value?.choose(choice);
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
  <!-- Compact, non-modal first launch for open-source Core. Live feeds are not
       auto-enabled until the visitor asks; shared links skip this surface
       entirely. It returns every session until "Don't show this again" is
       ticked — see src/firstRunExperience.js for the full show policy. -->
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
    >Olho da <em>Avix</em> pelo Mundo</UiDialogHeader>
    <div class="first-run-choices ui-scroll" :data-scrollable="launcher?.scrollable ?? undefined">
      <p class="avix-slogan">Enxergando o melhor do mundo para você.</p>
      <p id="first-run-description">Olá, eu sou a Avix! Escolha um lugar no mapa para ver imagens das ruas e acompanhar tempestades. Use dados públicos e reais para planejar seu dia e suas viagens.</p>
      <div class="first-run-tips">
        <button
          v-for="item in AVIX_SHORTCUTS"
          :key="item.id"
          type="button"
          class="first-run-tip"
          :data-first-run-choice="item.id"
          :aria-disabled="String(launcher?.busy === 'true')"
          @keydown.enter="onPrimaryKeydown"
          @click="onPrimary($event, item.id)"
        >
          <UiIcon :name="item.icon" :size="25" />
          <strong>{{ item.title }}</strong>
          <small>{{ item.hint }}</small>
        </button>
      </div>
    </div>
    <div class="ui-dialog-footer first-run-footer">
      <UiCheckbox class="first-run-suppress" :input-attrs="suppressBoxAttrs" @change="onSuppress">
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
        data-first-run-choice="explore"
        data-first-run-primary
        aria-describedby="first-run-title first-run-description"
        :aria-disabled="String(launcher?.busy === 'true')"
        @keydown.enter="onPrimaryKeydown"
        @click="onPrimary"
      >
        Entrar com a Avix <UiIcon name="arrow_forward" :size="null" />
      </UiButton>
    </div>
  </aside>
</template>
