(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const brand = document.querySelector('.brand');
  const logo = brand.querySelector('strong');
  let stop = null;
  let pending = false;
  function start() {
  stop?.();
  if (reduce.matches || !logo.animate) {
    root.classList.remove('intro-pending');
    return;
  }
  if (document.hidden) { pending = true; return; }
  pending = false;
  window.scrollTo({top:0,behavior:'instant'});
  const bounds = logo.getBoundingClientRect();
  const veil = document.createElement('div');
  veil.className = 'intro-veil';
  veil.setAttribute('aria-hidden', 'true');
  const flying = document.createElement('div');
  flying.className = 'brand intro-logo';
  flying.setAttribute('aria-hidden', 'true');
  flying.append(logo.cloneNode(true));
  Object.assign(flying.style, {left: bounds.left + 'px', top: bounds.top + 'px', width: bounds.width + 'px', height: bounds.height + 'px'});
  root.classList.add('intro-running');
  document.body.append(veil, flying);
  root.classList.remove('intro-pending');
  document.querySelector('header').inert = true;
  document.querySelector('main').inert = true;
  const scale = Math.min(4.5, (innerWidth - 96) / bounds.width);
  const x = (innerWidth - bounds.width * scale) / 2 - bounds.left;
  const y = (innerHeight - bounds.height * scale) / 2 - bounds.top;
  // 0–1.6s: logo appears; 1.6–3.2s: flight; 3.2–4s: site reveal.
  const totalDuration = 4000;
  const landingTime = 3200;
  const initialTransform = `translate(${x}px, ${y}px) scale(${scale})`;
  const flight = flying.animate([
    {transform:initialTransform, offset:0},
    {transform:initialTransform, offset:.4, easing:'cubic-bezier(.76,0,.24,1)'},
    {transform:'translate(0, 0) scale(1)', offset:.8},
    {transform:'translate(0, 0) scale(1)', offset:1}
  ], {duration:totalDuration, fill:'both'});
  let done = false;
  let timer;
  let revealTimer;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    clearTimeout(revealTimer);
    root.classList.remove('intro-pending','intro-running','intro-reveal');
    document.querySelector('header').inert = false;
    document.querySelector('main').inert = false;
    brand.style.removeProperty('visibility');
    flying.remove(); veil.remove();
    flight.cancel();
    window.removeEventListener('keydown',onKey);
    reduce.removeEventListener('change',finish);
    stop = null;
  };
  const onKey = event => { if (event.key === 'Escape') finish(); };
  stop = finish;
  revealTimer = setTimeout(() => {
    if (done) return;
    brand.style.visibility = 'visible';
    flying.style.visibility = 'hidden';
    root.classList.add('intro-reveal');
  }, landingTime);
  flight.finished.then(finish).catch(finish);
  window.addEventListener('keydown',onKey);
  reduce.addEventListener('change',finish,{once:true});
  timer = setTimeout(finish,8500);
  }
  brand.addEventListener('click',event=>{
    event.preventDefault();
    history.replaceState(null,'','#home');
    start();
  });
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && pending) start();
    else if (document.hidden && stop) {stop();pending=true;}
  });
  window.addEventListener('pageshow',event=>{
    if (event.persisted && (!location.hash || location.hash === '#home')) start();
  });
  if (!location.hash || location.hash === '#home') start();
  else root.classList.remove('intro-pending');
})();

