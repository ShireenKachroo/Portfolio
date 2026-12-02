/* ==========================================================================
   interactions.js — scroll reveals, "Quick look" expanders, copy-email.
   ========================================================================== */
(function () {
  'use strict';
  window.Site = window.Site || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll reveals: anything with data-reveal fades in once */
  let observer = null;
  if ('IntersectionObserver' in window && !reduce) {
    observer = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); observer.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  window.Site.reveal = function (scope) {
    (scope || document).querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => {
      if (observer) observer.observe(el); else el.classList.add('is-visible');
    });
  };

  /* Expanders: <button data-expander aria-controls="panelId"> toggles .expander-panel#panelId */
  document.querySelectorAll('[data-expander]').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
    });
  });

  /* Copy email */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Copied';
      } catch (err) {
        btn.textContent = btn.dataset.copy;       // clipboard blocked: show the address instead
      }
      setTimeout(() => { btn.textContent = label; }, 2200);
    });
  });
})();
