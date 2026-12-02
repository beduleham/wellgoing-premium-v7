/* Shared KO/EN player. Load on viewing, respect manual pause and reduced motion. */
(() => {
  const english = document.documentElement.lang === 'en';
  const words = english
    ? { play: 'Play', pause: 'Pause', replay: 'Replay', sound: 'Sound on', mute: 'Mute' }
    : { play: '재생', pause: '일시정지', replay: '다시 재생', sound: '소리 켜기', mute: '소리 끄기' };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-brandfilm]').forEach(figure => {
    const video = figure.querySelector('video');
    const controls = figure.querySelector('.brandfilm-controls');
    const play = figure.querySelector('[data-film-play]');
    const sound = figure.querySelector('[data-film-sound]');
    const error = figure.querySelector('.brandfilm-error');
    let visible = false;
    let manualPause = false;
    let finished = false;
    let pending = false;
    video.muted = true;
    video.controls = false;
    controls.hidden = false;
    const render = () => {
      play.textContent = finished ? words.replay : video.paused ? words.play : words.pause;
      sound.textContent = video.muted ? words.sound : words.mute;
    };
    const start = async () => {
      if (pending) return;
      pending = true;
      try { await video.play(); } catch (_) { /* Keep the poster and manual play available. */ }
      finally { pending = false; render(); }
    };
    const auto = () => {
      if (!visible || document.hidden) { video.pause(); return; }
      if (!manualPause && !finished && !reducedMotion.matches && !navigator.connection?.saveData) start();
    };
    play.addEventListener('click', () => {
      if (video.paused) {
        manualPause = false;
        if (finished) { video.currentTime = 0; finished = false; }
        start();
      } else { manualPause = true; video.pause(); }
    });
    sound.addEventListener('click', () => { video.muted = !video.muted; render(); });
    video.addEventListener('play', render);
    video.addEventListener('pause', render);
    video.addEventListener('volumechange', render);
    video.addEventListener('ended', () => { finished = true; render(); });
    video.addEventListener('error', () => { error.hidden = false; });
    document.addEventListener('visibilitychange', auto);
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) video.pause(); else auto(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .25;
        auto();
      }, { threshold: [0, .25] }).observe(video);
    }
    render();
  });
})();
