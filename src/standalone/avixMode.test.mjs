import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPinia, disposePinia } from 'pinia';
import { useAvixMode } from '../ui/stores/avixMode.js';
import { startAvixMode } from './avixMode.js';

function setup(t) {
  const pinia = createPinia();
  const controller = new AbortController();
  const feeds = new Set();
  const requests = [];
  const params = [];
  let change, intent;
  const dataManager = {
    subscribe(fn) { change = fn; return () => { change = null; }; },
    subscribeVisibilityRequests(fn) { intent = fn; return () => { intent = null; }; },
    isEnabled: id => feeds.has(id),
    isEffectivelyEnabled: id => feeds.has(id),
    setLayerParams: (...args) => params.push(args),
    setEnabled(layerId, enabled, { origin }) {
      requests.push([layerId, enabled, origin]);
      intent({ layerId, enabled, origin });
      if (enabled) feeds.add(layerId);
      else feeds.delete(layerId);
      change({ type: 'visibility', layerId, enabled });
    },
  };
  t.after(() => {
    controller.abort();
    disposePinia(pinia);
  });
  startAvixMode({ dataManager, styleManager: {}, signal: controller.signal }, pinia);
  return { controller, mode: useAvixMode(pinia), requests, params, feeds };
}

test('Demo opens local news, shares feeds with Full and respects manual changes', async t => {
  const { controller, mode, requests, params, feeds } = setup(t);
  await Promise.resolve();
  assert.equal(mode.demo, true);
  assert.deepEqual([...feeds], ['flights', 'weather-radar', 'traffic', 'news']);
  assert.ok(requests.every(([, , origin]) => origin === 'programmatic'));
  assert.deepEqual(params, [['news', { filters: { section: 'local', area: null } }]]);
  mode.toggle('flights');
  mode.switchMode();
  assert.equal(mode.demo, false);
  assert.equal(feeds.size, 3);
  mode.switchMode();
  assert.equal(mode.layers.flights, false);
  assert.equal(requests.length, 5);
  controller.abort();
  assert.equal(mode.active, false);
  mode.toggle('news');
  assert.equal(requests.length, 5);
});

test('shutdown before restoration leaves feeds untouched', async t => {
  const { controller, requests, mode } = setup(t);
  controller.abort();
  await Promise.resolve();
  assert.equal(mode.active, false);
  assert.deepEqual(requests, []);
});
