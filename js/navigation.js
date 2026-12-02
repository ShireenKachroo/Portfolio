
/* ==========================================================================
   navigation.js — sticky header, mobile menu, active page and section.
   ========================================================================== */
(function () {
  'use strict';

  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  if (!header || !toggle || !nav) return;

  /* Sticky header */
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Highlight the current page */
  const normalizePath = (path) => {
    const clean = path.replace(/\/+$/, '');

    if (!clean) return '/index.html';

    const lastPart = clean.slice(clean.lastIndexOf('/') + 1);

    return lastPart.includes('.') ? clean : `${clean}/index.html`;
  };

  const currentPath = normalizePath(window.location.pathname);

  nav.querySelectorAll('.nav-list a[href]').forEach((link) => {
    const target = new URL(link.href, window.location.href);

    if (
      normalizePath(target.pathname) === currentPath &&
      !target.hash
    ) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* Mobile menu */
  const mq = window.matchMedia('(max-width: 44rem)');

  function setOpen(open, returnFocus) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));

    const label = toggle.querySelector('.sr-only');
    if (label) {
      label.textContent = open ? 'Close menu' : 'Open menu';
    }

    if (!open && returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => {
    setOpen(!nav.classList.contains('is-open'));
  });

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false, true);
    }
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) {
      setOpen(false);
    }
  });

  mq.addEventListener('change', () => setOpen(false));

  /* Active homepage section — Contact */
  const links = [...nav.querySelectorAll('[data-spy]')];

  if (!links.length || !('IntersectionObserver' in window)) return;

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      links.forEach((link) => {
        const active = link.dataset.spy === entry.target.id;

        link.classList.toggle('is-active', active);

        if (active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, {
    rootMargin: '-45% 0px -50% 0px'
  });

  document.querySelectorAll('main > section[id]').forEach((section) => {
    spy.observe(section);
  });
})();
