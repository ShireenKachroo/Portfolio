/* ==========================================================================
   main.js — runs last. Starts the parts that depend on the others.
   Load order in every page:  mascot.js → content.js → navigation.js →
   interactions.js → main.js
   ========================================================================== */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  // Stagger the hero entrance
  document.querySelectorAll('.hero [data-enter]').forEach((el, i) => el.style.setProperty('--i', i));
  // Number reveals within a group so siblings arrive one after another
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    group.querySelectorAll('[data-reveal]').forEach((el, i) => el.style.setProperty('--d', i));
  });
  if (window.Site.renderArticles) window.Site.renderArticles();
  window.Site.reveal(document);
})();
