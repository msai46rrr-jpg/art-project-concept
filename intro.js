(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const brand = document.querySelector('header .brand');
  const logo = brand.querySelector('strong');
  const sections = [...document.querySelectorAll('header, main, footer')];
  const totalDuration = 2800;
  let stop = null;
  let pending = false;

  function start() {
    stop?.();
    if (reduce.matches || !logo.animate) {
      window.scrollTo({top:0, behavior:'instant'});
      root.classList.remove('intro-pending');
      return;
    }
    if (document.hidden) { pending = true; return; }
    pending = false;
    window.scrollTo({top:0, behavior:'instant'});
    const veil = document.createElement('div');
    veil.className = 'intro-veil';
    veil.setAttribute('aria-hidden','true');
    const flying = document.createElement('div');
    flying.className = 'brand intro-logo';
    flying.append(logo.cloneNode(true));
    veil.append(flying);
    document.body.append(veil);
    root.classList.add('intro-running');
    root.classList.remove('intro-pending');
    sections.forEach(section => { section.inert = true; });

    const bounds = flying.getBoundingClientRect();
    const initialScale = Math.min(4.5, (innerWidth - 96) / bounds.width);
    // The centered word grows beyond every edge, rather than flying into the header.
    const finalScale = Math.max(innerWidth / bounds.width, innerHeight / bounds.height) * 5;
    const centered = scale => `translate(-50%, -50%) scale(${scale})`;
    const zoom = flying.animate([
      {transform:centered(initialScale), opacity:1, offset:0},
      {transform:centered(initialScale * 1.025), opacity:1, offset:.35, easing:'cubic-bezier(.68,.02,.4,1)'},
      {transform:centered(finalScale), opacity:1, offset:.94},
      {transform:centered(finalScale * 1.06), opacity:0, offset:1}
    ], {duration:totalDuration, fill:'both'});
    const curtain = veil.animate([
      {opacity:1, offset:0}, {opacity:1, offset:.78}, {opacity:0, offset:1}
    ], {duration:totalDuration, fill:'both'});
    let done = false;
    let revealTimer;
    let failSafe;
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(revealTimer);
      clearTimeout(failSafe);
      root.classList.remove('intro-pending','intro-running','intro-reveal');
      sections.forEach(section => { section.inert = false; });
      veil.remove();
      zoom.cancel();
      curtain.cancel();
      window.removeEventListener('keydown', onKey);
      reduce.removeEventListener('change', finish);
      stop = null;
    }
    function onKey(event) { if (event.key === 'Escape') finish(); }
    stop = finish;
    revealTimer = setTimeout(() => root.classList.add('intro-reveal'), 2200);
    failSafe = setTimeout(finish, 5500);
    zoom.finished.then(finish).catch(finish);
    window.addEventListener('keydown', onKey);
    reduce.addEventListener('change', finish, {once:true});
  }
  brand.addEventListener('click', event => {
    event.preventDefault();
    history.replaceState(null,'','#home');
    start();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && pending) start();
    else if (document.hidden && stop) { stop(); pending = true; }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && (!location.hash || location.hash === '#home')) start();
  });
  if (!location.hash || location.hash === '#home') start();
  else root.classList.remove('intro-pending');
})();
