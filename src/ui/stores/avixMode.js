import { defineStore } from 'pinia';
import { ref } from 'vue';

export const demoLayers = [
  { id: 'flights', name: 'Voos ao vivo', icon: 'flight' },
  { id: 'weather-radar', name: 'Clima', icon: 'partly_cloudy_day' },
  { id: 'traffic', name: 'Trânsito', icon: 'directions_car' },
  { id: 'news', name: 'Notícias', icon: 'newspaper' },
];
export const demoSky = [
  { id: 'sun', name: 'Sol', icon: 'light_mode' },
  { id: 'moon', name: 'Lua', icon: 'dark_mode' },
  { id: 'lighting', name: 'Dia e noite', icon: 'adjust' },
];

// Only the standalone application connects this switch. Embedded viewers
// and hosts with their own interface keep their existing behaviour.
export const useAvixMode = defineStore('avix-mode', () => {
  const active = ref(false);
  const demo = ref(false);
  const layers = ref({});
  let actions;
  function connect(owner) {
    actions = owner;
    active.value = true;
  }
  function disconnect() {
    actions = null;
    active.value = false;
    demo.value = false;
    layers.value = {};
  }
  return {
    active, demo, layers, connect, disconnect,
    switchMode: () => actions?.switchMode(),
    localNews: () => actions?.localNews(),
    toggle: (id) => actions?.toggle(id),
  };
});
