/* ==========================================================================
   tools/export-mascot.js — writes standalone .svg files into assets/mascot/
   Run from the project root:   node tools/export-mascot.js
   The files are generated from js/mascot.js, so the page and the exported
   assets always match. Re-run it after you change the mascot.
   ========================================================================== */
const fs = require('fs');
const path = require('path');
const Mascot = require('../js/mascot.js');

const css = fs.readFileSync(path.join(__dirname, '../css/mascot.css'), 'utf8').split('/* ---------- Part 2')[0];
const out = path.join(__dirname, '../assets/mascot');
fs.mkdirSync(out, { recursive: true });

const wrap = (svg) => svg.replace(/(<svg[^>]*>)/, `$1<style>${css.replace(/\s+/g, ' ')}</style>`);

// One file per pose, with the expression that suits it
const poseDefaults = { idle: 'happy', coding: 'thinking', reading: 'happy', waving: 'happy', peeking: 'curious' };
Mascot.POSES.forEach((p) => fs.writeFileSync(path.join(out, `blob-${p}.svg`), wrap(Mascot.svg(p, poseDefaults[p]))));
fs.writeFileSync(path.join(out, 'blob-waving-envelope.svg'), wrap(Mascot.svg('waving', 'happy', { envelope: true })));

// One file per expression (idle pose)
Mascot.EXPRESSIONS.forEach((e) => fs.writeFileSync(path.join(out, `blob-expression-${e}.svg`), wrap(Mascot.svg('idle', e))));

// Favicon: tight crop on the face, no animation
const fav = Mascot.svg('idle', 'happy').replace('viewBox="0 0 200 190"', 'viewBox="22 34 156 144"');
fs.writeFileSync(path.join(__dirname, '../assets/icons/favicon.svg'),
  wrap(fav).replace('<style>', '<style>.m-eye,.m-bodyg{animation:none}'));

console.log('Exported', fs.readdirSync(out).length, 'mascot SVGs + favicon');
