import { loadBundledJson } from './data/bundledJson.js';
import { prefersReducedMotion } from './reducedMotion.js';

const normalize = (text) =>
  text.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const heights = {
  flights: 150000,
  'weather-radar': 240000,
  traffic: 7000,
  news: 45000,
};

// Use a unique exact city name offline. For ambiguous names, addresses and
// places outside the pack, use the application's configured geocoders.
export async function resolveDestinations(choice, fields, placeSearch, signal) {
  const names =
    choice === 'flights' ? [fields?.origin, fields?.city] : [fields?.city];
  if (names.some((name) => !name?.trim())) {
    return { error: 'Preencha a cidade antes de continuar.' };
  }
  const pack = await loadBundledJson(
    new URL(
      './data/local_data/natural_earth/populated_places.json',
      import.meta.url,
    ),
    { signal },
  ).catch(() => null);
  const stops = [];
  for (const name of names) {
    signal.throwIfAborted();
    const key = normalize(name);
    const matches = pack?.places.filter(([city]) => normalize(city) === key);
    const place =
      matches?.length === 1
        ? { lat: matches[0][1], lng: matches[0][2] }
        : (await placeSearch.geocode(name.trim(), { signal })).place;
    if (!Number.isFinite(place?.lat) || !Number.isFinite(place?.lng)) {
      return {
        error: `Não encontrei “${name}”. Confira o nome e inclua o estado ou país.`,
      };
    }
    stops.push({
      lat: place.lat,
      lon: place.lng,
      alt: heights[choice],
      pitch: -90,
    });
  }
  if (
    stops.length === 2 &&
    stops[0].lat === stops[1].lat &&
    stops[0].lon === stops[1].lon
  ) {
    return { error: 'Escolha cidades diferentes para a origem e o destino.' };
  }
  return { stops };
}

export function visitDestinations(shell, stops) {
  const reduced = prefersReducedMotion();
  return shell.runImmediateLocationNavigation((generation) => {
    const fly = (stop) => shell.applyCameraState(stop, reduced ? 0 : 1.8);
    if (stops.length === 1 || reduced) return fly(stops.at(-1));
    const first = fly(stops[0]);
    // A manual camera move cancels the flight. Never take the controls back.
    first.done.then((result) => {
      if (result === 'complete' && generation === shell._navigationGeneration) {
        fly(stops[1]);
      }
    });
    return first;
  });
}
