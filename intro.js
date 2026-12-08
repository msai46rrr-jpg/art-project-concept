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
    const scrollRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    window.scrollTo({top:0, behavior:'instant'});
    const target = logo.getBoundingClientRect();
    const targetColor = getComputedStyle(brand).color;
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
    // Land precisely on the header logo, then hand over without a second logo flashing.
    const centered = `translate(${(veil.clientWidth - bounds.width) / 2}px, ${(innerHeight - bounds.height) / 2}px) scale(${initialScale})`;
    const landed = `translate(${target.left}px, ${target.top}px) scale(1)`;
    const flight = flying.animate([
      {transform:centered, color:'#e7dfce', offset:0},
      {transform:centered, color:'#e7dfce', offset:.30, easing:'cubic-bezier(.65,0,.2,1)'},
      {transform:landed, color:'#e7dfce', offset:.76},
      {transform:landed, color:targetColor, offset:1}
    ], {duration:totalDuration, fill:'both'});
    const curtain = veil.animate([
      {backgroundColor:'#080909', offset:0},
      {backgroundColor:'#080909', offset:.76},
      {backgroundColor:'rgba(8,9,9,0)', offset:1}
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
      window.scrollTo({top:0, behavior:'instant'});
      history.scrollRestoration = scrollRestoration;
      sections.forEach(section => { section.inert = false; });
      veil.remove();
      flight.cancel();
      curtain.cancel();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', finish);
      reduce.removeEventListener('change', finish);
      stop = null;
    }
    function onKey(event) { if (event.key === 'Escape') finish(); }
    stop = finish;
    revealTimer = setTimeout(() => root.classList.add('intro-reveal'), 2128);
    failSafe = setTimeout(finish, 5500);
    flight.finished.then(finish).catch(finish);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', finish, {once:true});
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
