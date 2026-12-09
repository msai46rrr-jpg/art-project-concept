(() => {
  'use strict';
  const menu = document.querySelector('#navigation');
  const button = document.querySelector('#menuButton');
  function closeMenu(returnFocus = false) {
    menu.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
    if(returnFocus) button.focus();
  }
  button.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', event => { if(event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if(event.key === 'Escape' && menu.classList.contains('open')) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if(!menu.contains(event.target) && !button.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if(!menu.contains(event.target) && !button.contains(event.target)) closeMenu();
  });
})();
