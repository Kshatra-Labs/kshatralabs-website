const autoplayPreference = matchMedia('(prefers-reduced-motion: no-preference)');

for (const scene of document.querySelectorAll('[data-film]')) {
  const video = scene.querySelector('video');
  const toggle = scene.querySelector('[data-film-toggle]');
  const speed = Number(scene.dataset.filmSpeed || 1);
  video.defaultPlaybackRate = speed;
  video.playbackRate = speed;
  let manual;
  let visible = false;
  let pending = false;

  function update() {
    const shouldPlay = visible && (manual ?? autoplayPreference.matches);
    if (!shouldPlay) {
      if (!video.paused) video.pause();
      return;
    }
    if (!video.paused || pending) return;

    pending = true;
    video.play().then(() => {
      if (!visible || !(manual ?? autoplayPreference.matches)) video.pause();
    }).catch(error => {
      if (error.name === 'NotAllowedError' || error.name === 'NotSupportedError') manual = false;
    }).finally(() => {
      pending = false;
    });
  }

  function updateLabel() {
    toggle.textContent = video.paused ? 'Play video' : 'Pause video';
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    manual = video.paused;
    visible = true;
    update();
  });
  video.addEventListener('play', updateLabel);
  video.addEventListener('pause', updateLabel);
  video.addEventListener('error', () => { toggle.hidden = true; });
  autoplayPreference.addEventListener('change', update);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: .22 }).observe(scene);
  }
}
