(() => {
  const intro = document.getElementById('avix-intro');
  const cover = document.getElementById('loading-screen');
  const portrait = document.getElementById('avix-face');
  const earth = document.getElementById('avix-earth');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  let cleanupTimer;

  function skip() {
    if (cover.classList.contains('hidden')) cover.style.transition = 'none';
    cleanup();
  }

  function cleanup() {
    clearTimeout(cleanupTimer);
    reduced.removeEventListener('change', skip);
    observer.disconnect();
    intro.remove();
  }

  const observer = new MutationObserver(() => {
    if (cover.querySelector('.loader-status--error')) skip();
    else if (cover.classList.contains('hidden') && intro.classList.contains('avix-waiting')) finish();
  });

  function finish() {
    observer.disconnect();
    cover.addEventListener('transitionend', cleanup, { once: true });
    cleanupTimer = setTimeout(cleanup, 650);
  }

  if (reduced.matches || params.get('intro') === '0' || params.get('embed') === '1' ||
      params.has('story') || params.has('stories')) return skip();

  intro.classList.add('avix-playing');
  intro.addEventListener('click', skip);
  reduced.addEventListener('change', skip);
  observer.observe(cover, { attributes: true, attributeFilter: ['class'], subtree: true });

  // Coordenadas da pupila no PNG original, relativas ao centro da imagem.
  const dx = (581 - 540) / 1080;
  const dy = (390 - 540) / 1080;
  portrait.style.transformOrigin = `${(dx + .5) * 100}% ${(dy + .5) * 100}%`;
  function ease(t, from, to) {
    const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return u * u * (3 - 2 * u);
  }

  // O compositor pode continuar o zoom enquanto o Cesium ocupa a thread principal.
  function play() {
    if (!intro.isConnected) return;
    const faceFrames = [];
    const earthFrames = [];
    const ratio = Math.min(innerWidth, innerHeight) / Math.max(innerWidth, innerHeight);
    const options = { duration: 3350, fill: 'forwards' };
    for (let i = 0; i <= 80; i++) {
      const t = options.duration * i / 80;
      const pan = ease(t, 450, 2030);
      const zoom = (.96 + .04 * ease(t, 0, 700)) * 19 ** ease(t, 520, 3320);
      faceFrames.push({
        transform: `translate(${-dx * pan * 100}%, ${-dy * pan * 100}%) scale(${zoom})`,
        opacity: ease(t, 0, 480) * (1 - ease(t, 2400, 3220)),
      });

      // A Terra começa do tamanho da pupila e termina na escala da câmera inicial.
      const pupil = zoom * (15 / 1080) * ratio / .385;
      const scale = pupil + (1 - pupil) * ease(t, 2280, 3350);
      earthFrames.push({
        transform: `scale(${scale})`,
        opacity: ease(t, 1900, 2420),
      });
    }
    portrait.animate(faceFrames, options);
    earth.animate(earthFrames, options).onfinish = () => {
      if (!intro.isConnected) return;
      intro.classList.replace('avix-playing', 'avix-waiting');
      if (cover.classList.contains('hidden')) finish();
    };
  }

  const timeout = setTimeout(skip, 4000);
  Promise.all([portrait.querySelector('img').decode(), earth.decode()])
    .then(play)
    .catch(skip)
    .finally(() => clearTimeout(timeout));
})();
