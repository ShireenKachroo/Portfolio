
/* ==========================================================================
   mascot.js — the blob.

   The character is built from small SVG pieces (body, limbs, eyes, brows,
   mouth, cheeks, props). Nothing is a bitmap. Every pose and expression is
   assembled from the same body and face coordinates, so the character always
   looks like the same blob.

   USE IT IN HTML:
     <div data-mascot data-pose="idle" data-expression="happy"></div>

   Attributes:
     data-pose         idle | coding | reading | waving | peeking
     data-expression   happy | curious | thinking | excited | sleepy | surprised
     data-envelope     (waving only) holds a tiny envelope
     data-gaze         eyes/face follow the cursor a little
     data-cycle        "happy,curious,thinking" → automatically cycles expressions
     data-sleepy       falls asleep after ~35 s without any activity
     data-hover        expression shown when poked (default: excited)
     data-say          "hi!|psst…" → handwritten lines shown on click

   USE IT IN JS:
     Mascot.svg('reading', 'happy')   → returns an SVG string
     Mascot.setExpression(el, 'sleepy')
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Shared pieces ---------- */

  const BODY =
    '<path class="m-body" d="M98 44C136 40 170 64 168 106C166 146 140 168 100 168C60 168 30 150 32 110C34 72 60 47 98 44Z"/>' +
    '<path class="m-shine" d="M54 88C58 74 68 64 82 58"/>';

  const SHADOW =
    '<ellipse class="m-shadow" cx="100" cy="177" rx="60" ry="6.5"/>';

  const CHEEKS =
    '<ellipse class="m-blush" cx="63" cy="122" rx="9" ry="5.5"/>' +
    '<ellipse class="m-blush" cx="137" cy="122" rx="9" ry="5.5"/>';

  const limb = (cx, cy, rot, rx = 8, ry = 12) =>
    `<ellipse class="m-limb" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`;

  const eye = (x, y, rx = 5, ry = 6.5) =>
    `<g class="m-eye"><ellipse class="m-ink" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>` +
    `<circle class="m-glint" cx="${x - rx * 0.3}" cy="${y - ry * 0.36}" r="${rx * 0.32}"/></g>`;

  const shut = (x) =>
    `<path class="m-line" d="M${x - 9} 107Q${x} 114 ${x + 9} 107"/>`;

  const brow = (d) => `<path class="m-line m-brow" d="${d}"/>`;
  const line = (d) => `<path class="m-line" d="${d}"/>`;

  const at = (x, y, s, inner) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

  const sparkle = (x, y, delay) =>
    at(x, y, 1, `<path class="m-line m-twinkle" style="animation-delay:${delay}s" d="M0-8V8M-8 0H8"/>`);

  const zed = (x, y, s, delay) =>
    at(x, y, s, `<path class="m-line m-float" style="animation-delay:${delay}s" d="M0 0H9L0 10H9"/>`);


  /* ---------- Expressions ---------- */

  const EXPRESSIONS = {
    happy: () => [
      CHEEKS +
        `<g class="m-eyes">${eye(82, 106)}${eye(118, 106)}</g>` +
        line('M91 121Q100 131 109 121'),
      '',
    ],

    curious: () => [
      CHEEKS +
        `<g class="m-eyes">${eye(82, 107)}${eye(118, 105, 6.3, 8)}</g>` +
        brow('M72 95Q81 93 90 96') +
        brow('M109 86Q118 80 127 86') +
        line('M94 125Q101 128 108 122'),
      '',
    ],

    thinking: () => [
      CHEEKS +
        `<g class="m-eyes">${eye(86, 103)}${eye(122, 103)}</g>` +
        brow('M73 91Q82 86 92 90') +
        brow('M110 91Q119 90 128 94') +
        line('M93 126Q98 122 103 126T113 125'),
      '<circle class="m-lav m-float" cx="152" cy="56" r="2.6"/>' +
        '<circle class="m-lav m-float" style="animation-delay:.5s" cx="162" cy="43" r="3.8"/>' +
        '<circle class="m-lav m-float" style="animation-delay:1s" cx="176" cy="26" r="6"/>',
    ],

    excited: () => [
      CHEEKS +
        `<g class="m-eyes">${eye(82, 106, 6.2, 7.8)}${eye(118, 106, 6.2, 7.8)}</g>` +
        brow('M72 90Q81 85 90 89') +
        brow('M110 89Q119 85 128 90') +
        '<path class="m-mouth" d="M90 118Q100 142 110 118Z"/>' +
        '<path class="m-tongue" d="M95 131Q100 127 105 131Q100 137 95 131Z"/>',
      sparkle(30, 56, 0) + sparkle(172, 50, 0.9),
    ],

    sleepy: () => [
      CHEEKS +
        `<g class="m-eyes">${shut(82)}${shut(118)}</g>` +
        line('M95 124Q100 127 105 124'),
      zed(148, 62, 0.8, 0) +
        zed(160, 46, 1.1, 0.6) +
        zed(174, 26, 1.4, 1.2),
    ],

    surprised: () => [
      CHEEKS +
        `<g class="m-eyes">${eye(82, 106, 6.5, 8)}${eye(118, 106, 6.5, 8)}</g>` +
        brow('M71 88Q81 80 91 87') +
        brow('M109 87Q119 80 129 88') +
        '<ellipse class="m-mouth" cx="100" cy="127" rx="5" ry="7"/>',
      line('M100 22V32M82 28L86 36M118 28L114 36'),
    ],
  };


  /* ---------- Poses ---------- */

  const book = () =>
    '<g class="m-book" transform="translate(0 -2)">' +
    '<path class="m-paper" d="M56 138Q78 129 100 139V172Q78 162 56 171Z"/>' +
    '<path class="m-paper" d="M144 138Q122 129 100 139V172Q122 162 144 171Z"/>' +
    '<path class="m-line m-thin" d="M64 147Q78 142 92 148M64 155Q78 150 92 156M64 163Q78 158 92 164"/>' +
    '<path class="m-line m-thin" d="M136 147Q122 142 108 148M136 155Q122 150 108 156M136 163Q122 158 108 164"/>' +
    '<path class="m-line m-thin" d="M100 140V171"/></g>';

  const laptop = () =>
    '<g transform="translate(0 14)"><ellipse class="m-shadow" cx="217" cy="158" rx="38" ry="4"/>' +
    '<rect class="m-paper" x="186" y="100" width="62" height="46" rx="5"/>' +
    '<path class="m-line" style="stroke:#89977C;stroke-width:2.4" d="M196 112H214M200 128H212"/>' +
    '<path class="m-line" style="stroke:#D9A58E;stroke-width:2.4" d="M218 112H236M216 120H230"/>' +
    '<path class="m-line" style="stroke:#C9BBD8;stroke-width:2.4" d="M200 120H210M218 128H234"/>' +
    '<rect class="m-ink m-cursor" x="216" y="134" width="3" height="7"/>' +
    '<path class="m-key" d="M180 146H254L248 158H186Z"/></g>';

  const POSES = {
    idle: (f, x) => ({
      vb: '0 0 200 190',
      vars: '',
      html:
        SHADOW +
        limb(35, 141, 26) +
        limb(165, 141, -26) +
        `<g class="m-bodyg">${BODY}<g class="m-face">${f}</g></g>` +
        `<g class="m-extra">${x}</g>`,
    }),

    waving: (f, x, o) => ({
      vb: '-12 0 227 190',
      vars: '',
      html:
        SHADOW +
        '<g class="m-wave"><ellipse class="m-limb" cx="181" cy="100" rx="8" ry="14" transform="rotate(32 181 100)"/></g>' +
        (o.envelope ? '' : limb(35, 141, 26)) +
        `<g class="m-bodyg">${BODY}<g class="m-face">${f}</g></g>` +
        (o.envelope
          ? '<g class="m-env"><g transform="rotate(-8 28 142)"><rect class="m-paper" x="8" y="128" width="40" height="28" rx="3"/>' +
            '<path class="m-line" d="M10 131L28 146L46 131"/><circle class="m-peach" cx="28" cy="148" r="3.2"/></g></g>' +
            limb(46, 153, -40, 7, 10)
          : '') +
        `<g class="m-extra">${x}</g>`,
    }),

    coding: (f, x) => ({
      vb: '0 0 262 190',
      vars: '--fx:4px;',
      html:
        SHADOW +
        limb(35, 141, 26) +
        `<g class="m-bodyg">${BODY}<g class="m-face">${f}</g></g>` +
        laptop() +
        '<g class="m-type"><ellipse class="m-limb" cx="178" cy="159" rx="7" ry="11" transform="rotate(-80 178 159)"/></g>' +
        `<g class="m-extra">${x}</g>`,
    }),

    reading: (f, x) => ({
      vb: '0 0 200 190',
      vars: '--fy:4px;',
      html:
        SHADOW +
        `<g class="m-bodyg">${BODY}<g class="m-face">${f}</g></g>` +
        book() +
        limb(57, 152, 52) +
        limb(143, 152, -52) +
        `<g class="m-extra">${x}</g>`,
    }),

    peeking: (f, x) => ({
      vb: '0 0 200 190',
      vars: '',
      html:
        SHADOW +
        `<g class="m-peekg"><g class="m-bodyg">${BODY}<g class="m-face">${f}</g></g></g>` +
        '<rect class="m-panel" x="0" y="26" width="62" height="164" rx="12"/>' +
        '<path class="m-line m-thin" d="M22 52V176"/>' +
        limb(62, 122, 8, 7, 10) +
        `<g class="m-extra">${x}</g>`,
    }),
  };


  /* ---------- Public SVG API ---------- */

  function svg(pose, expression, opts) {
    opts = opts || {};

    const [face, extra] =
      (EXPRESSIONS[expression] || EXPRESSIONS.happy)();

    const p =
      (POSES[pose] || POSES.idle)(face, extra, opts);

    return `<svg class="m-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${p.vb}" aria-hidden="true" focusable="false" style="${p.vars}">${p.html}</svg>`;
  }

  function setExpression(el, name) {
    const root = el && el.querySelector ? el : null;
    const face = root && root.querySelector('.m-face');
    const extra = root && root.querySelector('.m-extra');

    if (!face || !EXPRESSIONS[name]) return;

    const [f, x] = EXPRESSIONS[name]();

    face.innerHTML = f;

    if (extra) {
      extra.innerHTML = x;
    }

    root.classList.toggle('is-excited', name === 'excited');
    root.dataset.current = name;
  }

  const api = {
    svg,
    setExpression,
    POSES: Object.keys(POSES),
    EXPRESSIONS: Object.keys(EXPRESSIONS),
  };

  /* Node support */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }

  if (typeof document === 'undefined') return;

  window.Mascot = api;


  /* ---------- Browser behaviour ---------- */

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(pointer: fine)');

  const items = [];

  let lastActivity = Date.now();
  let gazeFrame = 0;
  let pointer = null;

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const it = items.find((item) => item.el === entry.target);
          if (it) it.visible = entry.isIntersecting;
        });
      }, { threshold: 0.1 })
    : null;


  /* Expression helper */

  function express(it, name, hold) {
    setExpression(it.el, name);

    clearTimeout(it.holdTimer);
    it.holdTimer = null;

    if (hold) {
      it.holdTimer = setTimeout(() => {
        it.holdTimer = null;

        if (!it.asleep) {
          setExpression(it.el, it.base);
        }
      }, hold);
    }
  }


  /* Hover and click reaction */

  function poke(it, hop) {
    const cls = hop ? 'is-hopping' : 'is-poked';

    it.el.classList.remove('is-poked', 'is-hopping');

    void it.el.offsetWidth;

    it.el.classList.add(cls);

    setTimeout(() => {
      it.el.classList.remove(cls);
    }, 800);

    express(it, it.el.dataset.hover || 'excited', 1600);
  }


  /* Speech bubble */

  function say(it) {
    const bubble =
      it.el.querySelector('.mascot-say') ||
      (it.el.parentElement &&
        it.el.parentElement.querySelector('.mascot-say'));

    const lines =
      (it.el.dataset.say || '').split('|').filter(Boolean);

    if (!bubble || !lines.length) return;

    it.sayIndex = ((it.sayIndex ?? -1) + 1) % lines.length;

    bubble.textContent = lines[it.sayIndex];
    bubble.classList.add('is-on');

    clearTimeout(it.sayTimer);

    it.sayTimer = setTimeout(() => {
      bubble.classList.remove('is-on');
    }, 2600);
  }


  /* Mount mascots */

  function mount(scope) {
    (scope || document).querySelectorAll('[data-mascot]').forEach((el) => {
      if (el.dataset.mounted) return;

      el.dataset.mounted = '1';
      el.classList.add('mascot');

      const base = el.dataset.expression || 'happy';

      el.insertAdjacentHTML(
        'afterbegin',
        svg(
          el.dataset.pose || 'idle',
          base,
          { envelope: el.hasAttribute('data-envelope') }
        )
      );

      const it = {
        el,
        base,
        visible: !io,
        asleep: false,
        flip: el.classList.contains('is-flipped'),
        holdTimer: null,
        sayTimer: null,
        cycleTimer: null,
      };

      items.push(it);

      if (io) {
        io.observe(el);
      }

      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') {
          poke(it);
        }
      });

      el.addEventListener('click', () => {
        poke(it, el.hasAttribute('data-hop'));
        say(it);
      });


      /* Automatic expression cycling */

      const list = [...new Set(
        (el.dataset.cycle || '')
          .split(',')
          .map((s) => s.trim())
          .filter((name) => EXPRESSIONS[name])
      )];

      if (list.length > 1 && !reduce.matches) {
        let index = list.indexOf(it.base);

        if (index === -1) {
          index = 0;
          it.base = list[0];
          setExpression(el, it.base);
        }

        it.cycleTimer = setInterval(() => {
          // Don't interrupt temporary hover/click reactions.
          if (it.asleep || document.hidden || it.holdTimer) {
            return;
          }

          index = (index + 1) % list.length;

          it.base = list[index];

          setExpression(el, it.base);
        }, 6000);
      }
    });
  }


  /* Cursor gaze */

  function updateGaze() {
    gazeFrame = 0;

    if (!pointer) return;

    items.forEach((it) => {
      if (!it.visible || !it.el.hasAttribute('data-gaze')) return;

      const r = it.el.getBoundingClientRect();

      const dx = pointer.x - (r.left + r.width / 2);
      const dy = pointer.y - (r.top + r.height / 2);

      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 280);

      const s = it.el.firstElementChild;

      if (!s) return;

      s.style.setProperty(
        '--gx',
        ((dx / d) * k * (it.flip ? -1 : 1)).toFixed(2)
      );

      s.style.setProperty(
        '--gy',
        ((dy / d) * k).toFixed(2)
      );
    });
  }


  /* Wake sleepy mascots */

  function wake() {
    items.forEach((it) => {
      if (it.asleep) {
        it.asleep = false;
        express(it, 'surprised', 900);
      }
    });
  }

  function activity() {
    lastActivity = Date.now();
    wake();
  }


  /* Initialise */

  function init() {
    mount();

    if (reduce.matches) return;

    if (fine.matches) {
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;

        pointer = {
          x: e.clientX,
          y: e.clientY,
        };

        if (!gazeFrame) {
          gazeFrame = requestAnimationFrame(updateGaze);
        }
      }, { passive: true });
    }

    ['pointermove', 'keydown', 'scroll', 'touchstart'].forEach((event) => {
      window.addEventListener(event, activity, { passive: true });
    });

    setInterval(() => {
      if (Date.now() - lastActivity < 35000) return;

      items.forEach((it) => {
        if (
          it.el.hasAttribute('data-sleepy') &&
          it.visible &&
          !it.asleep
        ) {
          it.asleep = true;
          express(it, 'sleepy');
        }
      });
    }, 4000);
  }


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
