/* Native scroll, one-time reveals, and a single architectural light pass. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...new Set(document.querySelectorAll('[data-reveal], .fade-in, [data-image-reveal]'))];
  const heroArt = document.querySelector('.hero-art');
  const observedTargets = new Map();
  const triggerFor = new Map();
  targets.forEach(target => {
    // A fully clipped image has no intersection area. Observe its unclipped figure.
    const trigger = target.hasAttribute('data-image-reveal') ? target.closest('figure') || target.parentElement || target : target;
    triggerFor.set(target, trigger);
    if (!observedTargets.has(trigger)) observedTargets.set(trigger, new Set());
    observedTargets.get(trigger).add(target);
  });
  let observer = null;
  function reveal(target) {
    target.classList.add('is-visible', 'visible');
    const trigger = triggerFor.get(target);
    const pending = observedTargets.get(trigger);
    pending?.delete(target);
    if (pending && !pending.size) observer?.unobserve(trigger);
  }
  function revealAll() {
    observer?.disconnect();
    targets.forEach(reveal);
    root.classList.remove('motion-ready', 'js-reveal');
    heroArt?.classList.remove('is-lit');
  }
  if (reduce.matches || !('IntersectionObserver' in window)) { revealAll(); return; }
  try {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) [...(observedTargets.get(entry.target) || [])].forEach(reveal);
      });
    }, { threshold: .12, rootMargin: '0px 0px -24px 0px' });
    // Only hide after a working observer exists; no-JS browsers stay readable.
    root.classList.add('motion-ready');
    observedTargets.forEach((pending, trigger) => { if (pending.size) observer.observe(trigger); });
  } catch { revealAll(); }
  // A keyboard jump must never land in an invisible card or block.
  document.addEventListener('focusin', event => {
    targets.forEach(target => {
      // Focusing the card link also reveals its image and caption descendants.
      if (target.contains(event.target) || event.target instanceof Element && event.target.contains(target)) reveal(target);
    });
  });
  reduce.addEventListener('change', event => { if (event.matches) revealAll(); });
  window.addEventListener('pageshow', event => { if (event.persisted) revealAll(); });
  if (!root.classList.contains('intro-running') && !root.classList.contains('intro-pending') && (!location.hash || location.hash === '#home')) {
    requestAnimationFrame(() => { if (!reduce.matches) heroArt?.classList.add('is-lit'); });
  }
})();
