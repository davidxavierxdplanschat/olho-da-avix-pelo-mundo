import { applicationPinia } from '../ui/vueRuntime.js';
import { useAvixMode, demoLayers, demoSky } from '../ui/stores/avixMode.js';
import { useDisplayStore } from '../ui/stores/display.js';
import { useWorldTimeStore } from '../ui/stores/worldTime.js';
import { isEmbedded } from '../app/embed.js';

export function startAvixMode({ dataManager, styleManager, signal }, pinia = applicationPinia()) {
  if (isEmbedded() || signal.aborted) return;
  const mode = useAvixMode(pinia);
  const display = useDisplayStore(pinia);
  const preferences = new Map();
  const ids = new Set(demoLayers.map(({ id }) => id));
  const enabled = (id) => dataManager.isEffectivelyEnabled(id);
  const refresh = () => {
    for (const id of ids) mode.layers[id] = enabled(id);
  };
  function localNews() {
    dataManager.setLayerParams('news', { filters: { section: 'local', area: null } });
  }
  const stop = dataManager.subscribe((event) => {
    if (mode.demo && event.type === 'visibility' && event.layerId === 'news' && event.enabled)
      localNews();
    if (!event.layerId || ids.has(event.layerId)) refresh();
  });
  // A choice made from a welcome card, voice or a panel supersedes any
  // temporary default, even when it requests an already active feed.
  const stopRequests = dataManager.subscribeVisibilityRequests(({ layerId, origin, enabled }) => {
    if (!ids.has(layerId)) return;
    if (origin === 'user' || origin === 'voice' || origin === 'tool') {
      preferences.set(layerId, enabled);
    }
    refresh();
  });

  async function setLayer(id, on, origin) {
    try {
      await dataManager.setEnabled(id, on, { origin, signal });
    } catch {
      // Report only the final intent, never an obsolete request.
    }
    if (signal.aborted) return;
    refresh();
    if (mode.demo && on && !enabled(id) && preferences.get(id) !== false) {
      const layer = demoLayers.find((item) => item.id === id);
      styleManager._showToast?.(`${layer.name} indisponível no momento.`);
    }
  }

  function switchMode() {
    mode.demo = !mode.demo;
    if (mode.demo) {
      const time = useWorldTimeStore(pinia);
      if (!time.time.live) time.goLive();
      display.act('previewDemoSky', true);
      if (dataManager.isEnabled('news')) localNews();
      for (const id of ids) {
        if (enabled(id) || preferences.get(id) === false) continue;
        void setLayer(id, true, 'programmatic');
      }
    } else {
      display.act('previewDemoSky', false);
    }
    refresh();
  }

  function toggle(id) {
    if (ids.has(id)) void setLayer(id, !enabled(id), 'user');
    else if (demoSky.some((item) => item.id === id))
      display.act('setSkySwitch', id, !display.sky.switches[id]);
  }

  signal.addEventListener('abort', () => {
    stop();
    stopRequests();
    mode.disconnect();
  }, { once: true });

  const begin = () => {
    if (signal.aborted) return;
    mode.connect({ switchMode, toggle, localNews });
    switchMode();
  };
  Promise.resolve(styleManager.initialRestorePromise).then(begin, begin);
}
