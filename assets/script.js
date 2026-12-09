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

// Les animations enrichissent le contenu sans jamais conditionner sa visibilité.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.motion-toggle');
let motionReduced = motionPreference.matches;
const activeAnimations = new Set();
function trackAnimation(animation) {
  activeAnimations.add(animation);
  animation.addEventListener('finish', () => activeAnimations.delete(animation), {once:true});
  animation.addEventListener('cancel', () => activeAnimations.delete(animation), {once:true});
  return animation;
}
function updateMotion() {
  document.documentElement.classList.toggle('motion-reduced', motionReduced);
  if (motionToggle) {
    motionToggle.setAttribute('aria-pressed', String(motionReduced));
    motionToggle.textContent = motionReduced ? 'Activer les animations' : 'Réduire les animations';
  }
  if (motionReduced) for (const animation of activeAnimations) animation.finish();
}
if (motionToggle) {
  motionToggle.hidden = false;
  motionToggle.addEventListener('click', () => { motionReduced = !motionReduced; updateMotion(); });
}
motionPreference.addEventListener('change', event => { motionReduced = event.matches; updateMotion(); });
updateMotion();

if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
  const entered = new WeakSet();
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      if (!entry.isIntersecting || entered.has(entry.target)) continue;
      entered.add(entry.target);
      // Animer le contenu interne évite de concurrencer le survol de la carte.
      const animatedElement = entry.target.matches('.project-card')
        ? entry.target.querySelector('.project-content') : entry.target;
      if (!motionReduced && animatedElement) trackAnimation(animatedElement.animate([
        {opacity:.4, transform:'translateY(28px)'},
        {opacity:1, transform:'translateY(0)'}
      ], {duration:650, easing:'cubic-bezier(.2,.7,.2,1)'}));
    }
  }, {threshold:.07});
  document.querySelectorAll('.project-card,.section-heading,.skill-card,.education,.contact-inner').forEach(el => revealObserver.observe(el));
}

// <details> conserve son comportement natif au clavier et sans JavaScript.
document.querySelectorAll('.project-details').forEach(details => {
  const content = details.querySelector('.details-content');
  if (!content || !content.animate) return;
  let animation = null;
  details.addEventListener('toggle', () => {
    if (animation) animation.cancel();
    animation = null;
    // Ne jamais intercepter le clic : le navigateur ouvre et ferme immédiatement,
    // même avec des clics rapides, au clavier ou quand les animations sont réduites.
    if (!details.open || motionReduced) return;
    animation = trackAnimation(content.animate([
      {opacity:.3, transform:'translateY(-8px)'},
      {opacity:1, transform:'translateY(0)'}
    ], {duration:360, easing:'cubic-bezier(.22,.8,.25,1)'}));
  });
});

const progressBar = document.querySelector('.reading-progress');
if (progressBar && progressBar.animate) {
  const progressAnimation = progressBar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}], {duration:1000,fill:'both'});
  progressAnimation.pause();
  let scheduled = false;
  function updateProgress() {
    scheduled = false;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progressAnimation.currentTime = total > 0 ? Math.max(0, Math.min(1000, window.scrollY / total * 1000)) : 0;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateProgress); }
  }, {passive:true});
  window.addEventListener('resize', updateProgress);
  document.addEventListener('toggle', updateProgress, true);
  updateProgress();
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
