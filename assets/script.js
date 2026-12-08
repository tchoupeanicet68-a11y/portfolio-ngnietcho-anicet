'use strict';

// Le contenu reste visible et les liens fonctionnent même sans JavaScript.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#nav-links');
const mobileViewport = window.matchMedia('(max-width: 760px)');

if (menuButton && navigation) {
  function closeMenu(returnFocus = false) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
    if (returnFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav')) closeMenu();
  });
  mobileViewport.addEventListener('change', () => closeMenu());
  menuButton.hidden = false;
  menuButton.setAttribute('aria-label', 'Ouvrir le menu');
  document.documentElement.classList.add('js');
}

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

// Repère de navigation uniquement : aucun contenu n'est masqué à l'entrée.
if ('IntersectionObserver' in window) {
  const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of sectionLinks) {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
  for (const link of sectionLinks) {
    const target = document.querySelector(link.hash);
    if (target) observer.observe(target);
  }
}
