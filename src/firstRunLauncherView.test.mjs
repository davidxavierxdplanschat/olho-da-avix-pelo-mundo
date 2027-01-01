// src/firstRunLauncherView.test.mjs — the welcome view renders the 1-screen
// Avix launcher initFirstRunExperience presents, and its controls, keyboard
// handlers, and checkbox call the launcher's controls.
import './testSupport/registerDom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp, nextTick } from 'vue';
import { createPinia } from 'pinia';
import {
  FIRST_RUN_SESSION_KEY,
  FIRST_RUN_STORAGE_KEY,
  initFirstRunExperience,
} from './firstRunExperience.js';
import { useFirstRunStore } from './ui/stores/firstRun.js';
import WelcomeView from './ui/views/WelcomeView.vue';

function memoryStorage(key, { refuse = false } = {}) {
  const values = new Map();
  return {
    getItem: (name) => values.get(name) ?? null,
    setItem: (name, next) => {
      if (refuse) throw new Error('blocked');
      values.set(name, next);
    },
    removeItem: (name) => {
      if (refuse) throw new Error('blocked');
      values.delete(name);
    },
    read: () => values.get(key) ?? null,
  };
}

/** The welcome view and an initialized launcher, revealed and painted. */
async function launch(
  t,
  {
    styleManager = {},
    dataManager = { setEnabled: async () => true },
    refuse = false,
  } = {},
) {
  document.body.replaceChildren();
  // Where focus was before the launcher opened.
  const opener = document.body.appendChild(document.createElement('button'));
  opener.focus();
  const frames = [];
  const previousFrame = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (callback) => frames.push(callback);
  const pinia = createPinia();
  const store = useFirstRunStore(pinia);
  const app = createApp(WelcomeView).use(pinia);
  app.mount(document.body.appendChild(document.createElement('div')));
  const storage = memoryStorage(FIRST_RUN_STORAGE_KEY, { refuse });
  const sessionStorageRef = memoryStorage(FIRST_RUN_SESSION_KEY);
  const launcher = initFirstRunExperience({
    styleManager,
    dataManager,
    documentRef: document,
    storage,
    sessionStorageRef,
    location: { search: '' },
    store,
  });
  t.after(() => {
    launcher?.destroy();
    app.unmount();
    globalThis.requestAnimationFrame = previousFrame;
  });
  await nextTick();
  const root = document.getElementById('first-run-launcher');
  // The list overflows its box until a test resizes it.
  const list = root.querySelector('.first-run-choices');
  const box = { scrollHeight: 400, clientHeight: 200 };
  Object.defineProperty(list, 'scrollHeight', { get: () => box.scrollHeight });
  Object.defineProperty(list, 'clientHeight', { get: () => box.clientHeight });
  for (const frame of frames.splice(0)) frame();
  await nextTick();
  return {
    launcher,
    pinia,
    root,
    list,
    box,
    opener,
    storage,
    sessionStorageRef,
    frames,
  };
}

test('the card is hidden until initialized, then reveals the 1-screen Avix welcome', async (t) => {
  document.body.replaceChildren();
  const pinia = createPinia();
  const app = createApp(WelcomeView).use(pinia);
  app.mount(document.body.appendChild(document.createElement('div')));
  const hidden = document.getElementById('first-run-launcher');
  assert.equal(hidden.hidden, true);
  assert.equal(hidden.className, 'ui-dialog-frame');
  app.unmount();

  const { root, list } = await launch(t);
  assert.equal(root.hidden, false);
  assert.equal(root.classList.contains('visible'), true);
  assert.equal(root.hasAttribute('aria-hidden'), false);
  assert.equal(root.getAttribute('tabindex'), '-1');
  assert.equal(list.dataset.scrollable, 'true');
  assert.equal(root.querySelector('[data-first-run-status]').textContent, '');
  assert.equal(
    root.querySelector('#first-run-title img').alt,
    'Olho da Avix pelo Mundo',
  );
  // Auto-reveal focuses the dialog container itself rather than the primary
  // button so no unsolicited keyboard focus ring flashes on first paint.
  assert.ok(document.activeElement === root);

  assert.equal(
    root.querySelector('.first-run-hero').getAttribute('role'),
    'img',
  );
  assert.equal(root.querySelector('[data-first-run-mode="god"]'), null);
  assert.equal(root.querySelector('[data-first-run-mode="analyst"]'), null);
  assert.equal(root.querySelector('.first-run-dots'), null);
  assert.equal(root.querySelector('.first-run-back'), null);
  assert.equal(root.querySelector('[data-first-run-start]'), null);
  assert.equal(root.querySelector('[data-first-run-stories]'), null);

  // Four shortcuts render directly on the single screen.
  assert.deepEqual(
    [...root.querySelectorAll('.first-run-tips .first-run-tip strong')].map(
      (node) => node.textContent,
    ),
    [
      'Veja os voos ao vivo',
      'Veja o clima',
      'Ative o trânsito',
      'Notícias do lugar',
    ],
  );

  // Single-click CTA launches Avix directly.
  const primary = root.querySelector('[data-first-run-primary]');
  assert.equal(primary.dataset.firstRunChoice, 'explore');
  assert.match(primary.textContent, /Entrar com a Avix/);
  assert.deepEqual(primary.getAttribute('aria-describedby').split(' '), [
    'first-run-title',
    'first-run-description',
  ]);
});

test('a single click or Enter launches Avix and dismisses the current welcome', async (t) => {
  const { root, sessionStorageRef } = await launch(t);
  const enter = root.querySelector('[data-first-run-primary]');
  const repeated = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    bubbles: true,
    cancelable: true,
  });
  enter.dispatchEvent(repeated);
  assert.equal(repeated.defaultPrevented, true);
  // Double-click detail > 1 is ignored.
  enter.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 }));
  await nextTick();
  assert.equal(root.classList.contains('visible'), true);

  enter.click();
  await new Promise((resolve) => setTimeout(resolve));
  await nextTick();
  assert.equal(root.classList.contains('visible'), false);
  assert.equal(root.getAttribute('aria-hidden'), 'true');
  assert.notEqual(sessionStorageRef.read(), null);
});

test('pressing Enter on the auto-focused dialog launches Avix', async (t) => {
  const { root, sessionStorageRef } = await launch(t);
  assert.ok(document.activeElement === root);
  root.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    }),
  );
  await new Promise((resolve) => setTimeout(resolve));
  await nextTick();
  assert.equal(root.classList.contains('visible'), false);
  assert.notEqual(sessionStorageRef.read(), null);
});

test('Shift+Tab on the auto-focused dialog wraps to the last control instead of escaping', async (t) => {
  const { root } = await launch(t);
  const rect = () => [{ left: 0, top: 0, width: 100, height: 32 }];
  root.getClientRects = rect;
  for (const control of root.querySelectorAll('button, input'))
    control.getClientRects = rect;
  assert.ok(document.activeElement === root);
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey: true,
    bubbles: true,
    cancelable: true,
  });
  root.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
  assert.ok(
    document.activeElement === root.querySelector('[data-first-run-primary]'),
    'Shift+Tab from the dialog container wraps cleanly to the primary CTA',
  );
});

test('a refused write takes the tick back and says why', async (t) => {
  const { root, storage } = await launch(t, { refuse: true });
  const box = root.querySelector('[data-first-run-suppress]');
  box.click();
  await nextTick();
  assert.equal(box.checked, false, 'the tick is taken back');
  assert.equal(storage.read(), null);
  assert.equal(
    root.querySelector('[data-first-run-status]').textContent,
    'This browser is blocking storage, so that could not be saved.',
  );
});

test('a saved tick stays ticked', async (t) => {
  const { root, storage } = await launch(t);
  const box = root.querySelector('[data-first-run-suppress]');
  box.click();
  await nextTick();
  assert.equal(box.checked, true);
  assert.equal(storage.read(), 'suppressed');
});

test('the SKIP button closes the card the way ESC does', async (t) => {
  const { root, sessionStorageRef } = await launch(t);
  root.querySelector('[data-first-run-dismiss]').click();
  await nextTick();
  assert.equal(root.classList.contains('visible'), false);
  assert.equal(root.getAttribute('aria-hidden'), 'true');
  assert.notEqual(sessionStorageRef.read(), null, 'dismissed for the session');
  root
    .querySelector('.first-run-hero')
    .dispatchEvent(new Event('transitionend', { bubbles: true }));
  await nextTick();
  assert.equal(
    document.getElementById('first-run-launcher'),
    root,
    'child transitions do not finish dismissal',
  );
  root.dispatchEvent(new Event('transitionend'));
  await nextTick();
  assert.equal(document.getElementById('first-run-launcher') === null, true);
});

test('the scroll fade clears when the content fits after a resize', async (t) => {
  const { list, box } = await launch(t);
  assert.equal(list.dataset.scrollable, 'true');
  box.scrollHeight = 200;
  window.dispatchEvent(new Event('resize'));
  await nextTick();
  assert.equal(list.dataset.scrollable, 'false');
});

test('ESC closes the card, returns focus, and removes it without a transition', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { root, opener, sessionStorageRef } = await launch(t);
  assert.ok(document.activeElement !== opener, 'the launcher took focus');
  document.activeElement.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await nextTick();
  assert.equal(root.getAttribute('aria-hidden'), 'true');
  assert.notEqual(sessionStorageRef.read(), null);
  assert.ok(document.activeElement === opener, 'focus returns where it was');
  // Reduced motion: no transitionend, so the bounded fallback removes it.
  t.mock.timers.tick(400);
  await nextTick();
  assert.equal(document.getElementById('first-run-launcher') === null, true);
});

for (const layer of ['flights', 'weather-radar', 'traffic', 'news']) {
  test(`the ${layer} shortcut enables only its own layer`, async (t) => {
    const calls = [];
    const stops = [];
    const { root } = await launch(t, {
      styleManager: {
        runImmediateLocationNavigation: (navigate) => navigate(),
        applyCameraState: (stop) => {
          stops.push(stop);
          return { done: Promise.resolve('complete') };
        },
      },
      dataManager: { setEnabled: (...args) => calls.push(args) },
    });
    root.querySelector(`[data-first-run-choice="${layer}"]`).click();
    await nextTick();
    assert.deepEqual(calls, []);
    assert.deepEqual(stops, []);
    const inputs = root.querySelectorAll('#avix-places input');
    assert.equal(inputs.length, layer === 'flights' ? 2 : 1);
    for (const input of inputs) {
      input.value = input.name === 'origin' ? 'Sao Paulo' : 'Recife';
      input.dispatchEvent(new Event('input'));
    }
    root
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, [[layer, true, { origin: 'user' }]]);
    assert.deepEqual(
      stops.map((stop) => stop.lat),
      layer === 'flights' ? [-23.557, -8.074] : [-8.074],
    );
    assert.equal(root.classList.contains('visible'), false);
  });
}

test('an unknown place leaves the form open without enabling layers', async (t) => {
  const calls = [];
  const { root } = await launch(t, {
    styleManager: { placeSearch: { geocode: async () => ({ place: null }) } },
    dataManager: { setEnabled: (...args) => calls.push(args) },
  });
  root.querySelector('[data-first-run-choice="news"]').click();
  await nextTick();
  const input = root.querySelector('#avix-places input');
  input.value = 'Lugar inexistente';
  input.dispatchEvent(new Event('input'));
  root
    .querySelector('form')
    .dispatchEvent(new Event('submit', { cancelable: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(calls, []);
  assert.match(
    root.querySelector('[data-first-run-status]').textContent,
    /Não encontrei/,
  );
  assert.equal(root.classList.contains('visible'), true);
});

test('a pending feed does not keep the map covered', async (t) => {
  const feed = Promise.withResolvers();
  const { root } = await launch(t, {
    styleManager: {
      runImmediateLocationNavigation: (navigate) => navigate(),
      applyCameraState: () => ({ done: Promise.resolve('complete') }),
    },
    dataManager: { setEnabled: () => feed.promise },
  });
  root.querySelector('[data-first-run-choice="weather-radar"]').click();
  await nextTick();
  const input = root.querySelector('#avix-places input');
  input.value = 'Salvador';
  input.dispatchEvent(new Event('input'));
  root
    .querySelector('form')
    .dispatchEvent(new Event('submit', { cancelable: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(root.classList.contains('visible'), false);
  feed.resolve(true);
});
