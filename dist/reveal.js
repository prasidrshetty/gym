// Reveal section text as it enters the viewport. Content stays visible when
// JavaScript, IntersectionObserver, or motion support is unavailable.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const textSelectors = [
    '.intro .section-kicker', '.intro .display-heading', '.intro-copy > p', '.intro-links',
    '.training-wheel .section-kicker', '.wheel-instruction', '.wheel-intro h2',
    '.wheel-intro-copy', '.wheel-detail',
    '.memberships .section-kicker', '.memberships .display-heading',
    '.memberships .section-head > p', '.plan-card h3', '.plan-duration', '.plan-price',
    '.transformations .section-kicker', '.transformations .display-heading',
    '.transformation-head > p', '.transformation-copy', '.transformation-note',
    '.trainer .section-kicker', '.trainer-small', '.trainer-name', '.trainer-copy',
    '.booking .section-kicker', '.booking .display-heading', '.booking-intro > p',
    '.booking-note', '.booking-form',
    '.location .section-kicker', '.location h2', '.location p'
  ];
  const items = [...document.querySelectorAll(textSelectors.join(', '))];
  let previousSection = null;
  let stagger = 0;

  items.forEach((item) => {
    const section = item.closest('section');
    if (section !== previousSection) {
      previousSection = section;
      stagger = 0;
    }
    item.style.setProperty('--reveal-delay', `${Math.min(stagger, 3) * 80}ms`);
    stagger += 1;
    item.classList.add('reveal-item');

    // Keep text already on screen visible from the first paint.
    if (item.getBoundingClientRect().top < window.innerHeight * 0.94) {
      item.classList.add('is-visible');
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

  document.documentElement.classList.add('reveal-ready');
  items.filter((item) => !item.classList.contains('is-visible')).forEach((item) => observer.observe(item));
}
