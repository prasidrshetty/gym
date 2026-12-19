(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clips = [...document.querySelectorAll('.transformation-video')];

  clips.forEach((video) => {
    const button = video.parentElement.querySelector('.transformation-toggle');
    let manuallyPaused = false;

    function syncButton() {
      const playing = !video.paused;
      button.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${video.getAttribute('aria-label')}`);
    }

    async function play() {
      try {
        await video.play();
      } catch {
        // The poster and play button remain available if autoplay is blocked.
      }
      syncButton();
    }

    button.addEventListener('click', () => {
      if (video.paused) {
        manuallyPaused = false;
        play();
      } else {
        manuallyPaused = true;
        video.pause();
        syncButton();
      }
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !reducedMotion.matches && !manuallyPaused) play();
        else {
          video.pause();
          syncButton();
        }
      }, { threshold: 0.25 });
      observer.observe(video);
    } else if (!reducedMotion.matches) {
      play();
    }

    reducedMotion.addEventListener?.('change', () => {
      if (reducedMotion.matches) {
        video.pause();
        syncButton();
      }
    });
    syncButton();
  });
})();
