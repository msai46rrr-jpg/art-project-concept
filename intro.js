/* One measured journey: the studio mark becomes the site's navigation. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const brand = document.querySelector('header .brand');
  const logo = brand?.querySelector('strong');
  const heroArt = document.querySelector('.hero-art');
  const duration = 2450;
  let stop = null;

  function showContent() {
    root.classList.remove('intro-pending', 'intro-running', 'intro-reveal');
  }
  if (!brand || !logo) { showContent(); return; }

  function start() {
    stop?.();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (reduce.matches || !logo.animate || document.hidden) { showContent(); return; }
    const target = logo.getBoundingClientRect();
    if (!target.width || !target.height) { showContent(); return; }
    const oldFocus = document.activeElement;
    const sections = [...document.querySelectorAll('header, main, footer, .skip-link')];
    const previousInert = sections.map(element => element.inert);
    const veil = document.createElement('div');
    veil.className = 'intro-veil';
    veil.style.background = 'transparent';
    const curtain = document.createElement('div');
    curtain.setAttribute('aria-hidden', 'true');
    curtain.style.cssText = 'position:absolute;inset:0;background:#080909;pointer-events:none;';
    const flying = document.createElement('div');
    flying.className = 'brand intro-logo';
    flying.setAttribute('aria-hidden', 'true');
    flying.style.cssText = `position:absolute;left:0;top:0;width:${target.width}px;height:${target.height}px;transform-origin:0 0;pointer-events:none;`;
    const copy = logo.cloneNode(true);
    const originals = [logo, ...logo.querySelectorAll('*')];
    const clones = [copy, ...copy.querySelectorAll('*')];
    // Freeze the destination typography; geometry is measured, not guessed.
    originals.forEach((element, index) => {
      const style = getComputedStyle(element);
      ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','display','marginTop','marginBottom'].forEach(property => {
        clones[index].style[property] = style[property];
      });
      clones[index].style.animation = 'none';
      clones[index].removeAttribute('id');
    });
    flying.append(copy);
    const skip = document.createElement('button');
    skip.className = 'intro-skip';
    skip.type = 'button';
    skip.textContent = 'Пропустить';
    skip.setAttribute('aria-label', 'Пропустить вступление');
    veil.append(curtain, flying, skip);
    document.body.append(veil);
    root.classList.add('intro-running');
    root.classList.remove('intro-pending');
    sections.forEach(section => { section.inert = true; });
    heroArt?.classList.remove('is-lit');
    const scale = Math.max(1, Math.min(4.1, (veil.clientWidth - 80) / target.width));
    const centerX = (veil.clientWidth - target.width * scale) / 2;
    const centerY = (veil.clientHeight - target.height * scale) / 2;
    const centered = `translate(${centerX}px,${centerY}px) scale(${scale})`;
    const landed = `translate(${target.left}px,${target.top}px) scale(1)`;
    const color = getComputedStyle(brand).color;
    const animations = [];
    let done = false;
    let revealTimer;
    let failSafe;

    function finish() {
      if (done) return;
      done = true;
      clearTimeout(revealTimer);
      clearTimeout(failSafe);
      const focusWasInside = veil.contains(document.activeElement);
      showContent();
      sections.forEach((section, index) => { section.inert = previousInert[index]; });
      veil.remove();
      animations.forEach(animation => animation.cancel());
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', finish);
      document.removeEventListener('visibilitychange', onVisibility);
      reduce.removeEventListener('change', finish);
      stop = null;
      if (focusWasInside) {
        const destination = oldFocus instanceof HTMLElement && oldFocus !== document.body && oldFocus.isConnected ? oldFocus : brand;
        destination.focus({ preventScroll: true });
      }
      document.dispatchEvent(new CustomEvent('art:intro-complete'));
    }
    function onKey(event) {
      if (event.key === 'Escape') { event.preventDefault(); finish(); }
      else if (event.key === 'Tab') { event.preventDefault(); skip.focus(); }
    }
    function onVisibility() { if (document.hidden) finish(); }
    stop = finish;
    skip.addEventListener('click', finish);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', finish, { once: true });
    document.addEventListener('visibilitychange', onVisibility);
    reduce.addEventListener('change', finish, { once: true });
    failSafe = setTimeout(finish, duration + 800);
    try {
      const flight = flying.animate([
        { transform: centered, color: '#e7dfce', opacity: 0, offset: 0 },
        { transform: centered, color: '#e7dfce', opacity: 1, offset: .17 },
        { transform: centered, color: '#e7dfce', opacity: 1, offset: .23, easing: 'cubic-bezier(.22,.74,.18,1)' },
        { transform: landed, color, opacity: 1, offset: .78 },
        { transform: landed, color, opacity: 1, offset: 1 }
      ], { duration, fill: 'both' });
      animations.push(flight);
      animations.push(curtain.animate([
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: .55 },
        { opacity: 0, offset: 1 }
      ], { duration, fill: 'both' }));
      const project = copy.querySelector('.brand-project');
      if (project) animations.push(project.animate([
        { opacity: 0, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 460, delay: 120, fill: 'both', easing: 'ease-out' }));
      revealTimer = setTimeout(() => {
        root.classList.add('intro-reveal');
        heroArt?.classList.add('is-lit');
      }, 1450);
      flight.finished.then(finish).catch(finish);
    } catch { finish(); }
  }
  // Returning home is a normal link; an explicit click at home replays the mark.
  brand.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.scrollY > 24) return;
    event.preventDefault();
    history.replaceState(null, '', '#home');
    start();
  });
  if (!location.hash || location.hash === '#home') start();
  else showContent();
})();
