const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Header: subtle border + compacting once scrolled */
const header = document.getElementById('site-header');
if (header) {
  const setHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });
}

/* Mobile nav toggle */
const navToggle = document.getElementById('navToggle');
if (navToggle && header) {
  navToggle.addEventListener('click', () => {
    const isOpen = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
}
document.querySelectorAll('.mobile-nav a').forEach(link => {
  link.addEventListener('click', () => {
    if (header) {
      header.classList.remove('nav-open');
    }
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
});

/* Active section indicator */
const navLinks = document.querySelectorAll('.header-nav a[data-nav]');
const navSections = Array.from(navLinks)
  .map(link => document.getElementById(link.dataset.nav))
  .filter(Boolean);

if ('IntersectionObserver' in window && navSections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('is-active', link.dataset.nav === id);
        });
      }
    });
  }, { rootMargin: '-96px 0px -75% 0px', threshold: 0 });

  navSections.forEach(section => navObserver.observe(section));
}

/* Projects height collapsing structure */
document.querySelectorAll('.project-detail').forEach(detail => {
  const inner = document.createElement('div');
  inner.className = 'project-detail-inner';
  while (detail.firstChild) inner.appendChild(detail.firstChild);
  detail.appendChild(inner);
});

document.querySelectorAll('.project-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const project = trigger.closest('.project');
    const isOpen = project.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });
});


/* Scroll reveal Observer with dynamic staggered delays */
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealSelector = '.reveal-up, .reveal-left';
  const revealGroups = new Map();

  document.querySelectorAll(revealSelector).forEach(el => {
    if (el.style.getPropertyValue('--reveal-delay')) return;
    const parent = el.parentElement;
    if (!revealGroups.has(parent)) revealGroups.set(parent, []);
    revealGroups.get(parent).push(el);
  });

  revealGroups.forEach(siblings => {
    siblings.forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${Math.min(i, 9) * 90}ms`);
    });
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll(revealSelector).forEach(el => revealObserver.observe(el));

  /* Timeline draw trigger */
  const timeline = document.querySelector('.timeline');
  if (timeline) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          timeline.classList.add('is-visible');
          timelineObserver.unobserve(timeline);
        }
      });
    }, { threshold: 0.2 });
    timelineObserver.observe(timeline);
  }
} else {
  document.querySelectorAll('.reveal-up, .reveal-left').forEach(el => el.classList.add('is-visible'));
  const timeline = document.querySelector('.timeline');
  if (timeline) timeline.classList.add('is-visible');
}