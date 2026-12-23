import { $, $$, load, store, toast, copy, give, icon, icons } from './kit.js';
import { parse, readable, lchHex } from './color.js';
import { css, svg, paint, ramp, colorAt } from './gradient.js';

const S = (...a) => a.map(([at, hex]) => ({ at, hex })), P = (...a) => a.map(([hex, x, y]) => ({ hex, x, y }));
const BASE = { kind: 'linear', angle: 120, x: 50, y: 50, space: 'oklab', grain: 0, size: 70, stops: S([0, '#ff4d2e'], [55, '#ffb52e'], [100, '#fff1b8']), points: P(['#ff5a36', 50, 50], ['#ffd23f', 12, 14], ['#ff2e63', 88, 18], ['#2ec4b6', 82, 92], ['#1b4fff', 14, 90]) };
const PRESETS = [
  ['Рассвет', { kind: 'mesh', grain: 14 }],
  ['Абрикос', { kind: 'linear' }],
  ['Лагуна', { kind: 'linear', angle: 200, stops: S([0, '#d8ff5c'], [45, '#17c3a2'], [100, '#0a2f6b']) }],
  ['Плод', { kind: 'radial', x: 78, y: 12, stops: S([0, '#ffe45e'], [38, '#ff6b3d'], [100, '#7a0f3c']) }],
  ['Лёд', { kind: 'mesh', size: 80, points: P(['#dff4ff', 50, 50], ['#8fd3ff', 10, 20], ['#ffffff', 80, 10], ['#5c8dff', 90, 95], ['#b9ffe8', 15, 95]) }],
  ['Диск', { kind: 'conic', angle: 30, space: 'oklch', stops: S([0, '#ff3d68'], [33, '#ffc61a'], [66, '#1fb8ff'], [100, '#ff3d68']) }],
  ['Лес', { kind: 'mesh', size: 75, grain: 18, points: P(['#0c3b2e', 50, 50], ['#6d9773', 15, 12], ['#ffba00', 92, 20], ['#0a5c46', 80, 90], ['#b46617', 8, 95]) }],
  ['Ночь', { kind: 'radial', x: 20, y: 100, grain: 20, stops: S([0, '#ff7a59'], [30, '#c2185b'], [65, '#2a1a6e'], [100, '#080a24']) }],
].map(([n, p]) => [n, { ...BASE, ...p }]);
const clone = (v) => JSON.parse(JSON.stringify(v));
let g = { ...clone(PRESETS[0][1]), ...load('pereliv', {}) }, chosen = 0, past = [], format = 'css';
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const items = () => (g.kind === 'mesh' ? g.points : g.stops);
let mark = JSON.stringify(g), markTimer;
// один шаг отмены на одно действие: движение ползунка не дробится на сотни шагов
function touch() {
  clearTimeout(markTimer);
  markTimer = setTimeout(() => { const now = JSON.stringify(g); if (now !== mark) { past.push(mark); if (past.length > 80) past.shift(); mark = now; $('#undo').disabled = false; store('pereliv', g); } }, 350);
  draw();
}
const flush = () => { clearTimeout(markTimer); const now = JSON.stringify(g); if (now !== mark) { past.push(mark); mark = now; } };

let queued = false;
function draw() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const r = $('.stage').getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    paint(ctx, g, w, h);
    const d = ctx.getImageData(Math.round(w * 0.05), Math.round(h * 0.4), Math.max(1, Math.round(w * 0.5)), Math.max(1, Math.round(h * 0.2))).data;
    let a = 0, b = 0, c = 0, n = 0;
    for (let i = 0; i < d.length; i += 404) { a += d[i]; b += d[i + 1]; c += d[i + 2]; n++; }
    $('h1').style.color = readable('#' + [a, b, c].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join(''));
    const t = ctx.getImageData(Math.round(w * 0.9), 40, 1, 1).data;
    $('.stage').style.setProperty('--on', readable('#' + [...t].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('')));
    codeView();
  });
}
const codeText = () => (format === 'svg' ? svg(g) : `background: ${css(g)};`);
function codeView() {
  $('#code').value = codeText();
  $('#note').textContent = g.grain && format !== 'png' ? 'Зерно попадает только в PNG.' : g.kind === 'conic' && format === 'svg' ? 'В SVG нет конических градиентов, для этого вида возьмите CSS или PNG.' : 'Код одинаково выглядит во всех современных браузерах.';
  $('#copyCode').disabled = $('#svgFile').disabled = false;
  if (g.kind === 'conic') { $('#svgFile').disabled = true; if (format === 'svg') { $('#copyCode').disabled = true; $('#code').value = ''; } }
}

function controls() {
  const mesh = g.kind === 'mesh', list = items();
  chosen = Math.min(chosen, list.length - 1);
  $$('.kinds button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === g.kind));
  $$('#space button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.space === g.space));
  $('#track').hidden = $('#spaceBox').hidden = mesh;
  $('#swatches').hidden = !mesh;
  $('#atBox').hidden = mesh;
  $('#angleBox').hidden = !['linear', 'conic'].includes(g.kind);
  $('#sizeBox').hidden = !mesh;
  $('#track').innerHTML = mesh ? '' : g.stops.map((s, i) => `<button type="button" class="stop" data-i="${i}" role="slider" aria-valuemin="0" aria-valuemax="100"></button>`).join('');
  $('#swatches').innerHTML = mesh ? g.points.map((p, i) => `<button type="button" class="ib" data-pick="${i}" aria-label="${i ? 'Пятно ' + i : 'Фон'}"><i></i></button>`).join('') : '';
  $('#dots').innerHTML = mesh ? g.points.slice(1).map((_, i) => `<button type="button" class="dot" data-i="${i + 1}"></button>`).join('') : ['radial', 'conic'].includes(g.kind) ? '<button type="button" class="dot" data-center aria-label="Центр градиента"></button>' : '';
  $('#del').disabled = list.length <= (mesh ? 3 : 2) || (mesh && chosen === 0);
  $('#add').disabled = list.length >= 8;
  $('#add').lastChild.textContent = mesh ? 'Пятно' : 'Цвет';
  $('#undo').disabled = !past.length;
  sync();
}
function sync(skip) {
  const c = items()[chosen];
  if (skip !== 'hex') $('#hex').value = c.hex;
  $('#native').value = c.hex;
  if (g.kind !== 'mesh' && skip !== 'at') $('#at').value = Math.round(c.at);
  for (const k of ['angle', 'grain', 'size']) { $('#' + k).value = g[k]; $(`[for=${k}] output`).textContent = g[k] + (k === 'angle' ? '°' : '%'); }
  if (g.kind !== 'mesh') $('#track').style.setProperty('--g', `linear-gradient(90deg,${ramp(g).map(([at, h]) => `${h} ${at}%`).join(',')})`);
  $$('.stop').forEach((el, i) => { const s = g.stops[i]; el.style.cssText = `left:${s.at}%;--c:${s.hex}`; el.setAttribute('aria-pressed', i === chosen); el.setAttribute('aria-valuenow', Math.round(s.at)); el.setAttribute('aria-label', `Цвет ${s.hex}, положение`); });
  $$('[data-pick]').forEach((el, i) => { el.style.cssText = `--c:${g.points[i].hex}`; el.setAttribute('aria-pressed', i === chosen); });
  $$('.dot').forEach((el) => { const p = 'center' in el.dataset ? g : g.points[el.dataset.i]; el.style.cssText = `left:${p.x}%;top:${p.y}%;--c:${p.hex || '#fff'}`; if (p.hex) { el.setAttribute('aria-label', `Пятно ${p.hex}, двигается стрелками`); el.setAttribute('aria-pressed', Number(el.dataset.i) === chosen); } });
  touch();
}
const clamp = (v) => Math.min(100, Math.max(0, v));

// ---------- перетаскивание ----------
$('.stage').addEventListener('pointerdown', (e) => {
  const d = e.target.closest('.dot');
  if (!d) return;
  if (d.dataset.i) { chosen = Number(d.dataset.i); $('#del').disabled = g.points.length <= 3; sync(); }
  d.setPointerCapture(e.pointerId);
  d.onpointermove = (m) => { const r = $('.stage').getBoundingClientRect(), p = 'center' in d.dataset ? g : g.points[d.dataset.i]; p.x = Math.round(clamp(((m.clientX - r.left) / r.width) * 100) * 10) / 10; p.y = Math.round(clamp(((m.clientY - r.top) / r.height) * 100) * 10) / 10; sync(); };
  d.onpointerup = d.onpointercancel = () => { d.onpointermove = null; };
});
$('.stage').addEventListener('keydown', (e) => {
  const d = e.target.closest('.dot'), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!d || !v) return;
  e.preventDefault();
  const p = 'center' in d.dataset ? g : g.points[d.dataset.i], k = e.shiftKey ? 10 : 2;
  p.x = clamp(p.x + v[0] * k);
  p.y = clamp(p.y + v[1] * k);
  sync();
});
const track = $('#track');
track.addEventListener('pointerdown', (e) => {
  const r = track.getBoundingClientRect(), at = (m) => Math.round(clamp(((m.clientX - r.left) / r.width) * 100));
  let el = e.target.closest('.stop');
  if (!el) {
    if (g.stops.length >= 8) return toast('Больше восьми цветов не нужно');
    const p = at(e);
    g.stops.push({ at: p, hex: colorAt(g, p) });
    chosen = g.stops.length - 1;
    controls();
    el = $$('.stop')[chosen];
  } else { chosen = Number(el.dataset.i); sync(); }
  el.focus();
  track.setPointerCapture(e.pointerId);
  track.onpointermove = (m) => { g.stops[chosen].at = at(m); sync(); };
  track.onpointerup = track.onpointercancel = () => { track.onpointermove = null; };
});
track.addEventListener('keydown', (e) => {
  const el = e.target.closest('.stop');
  if (!el) return;
  chosen = Number(el.dataset.i);
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key];
  if (d) { e.preventDefault(); g.stops[chosen].at = clamp(g.stops[chosen].at + d * (e.shiftKey ? 10 : 1)); sync(); }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); $('#del').click(); }
});

// ---------- события ----------
function set(next) { flush(); g = clone(next); chosen = g.kind === 'mesh' ? 1 : 0; controls(); }
$('.presets').innerHTML = PRESETS.map(([n, p], i) => `<button type="button" data-p="${i}" aria-label="${n}" title="${n}" style="--g:${css(p).replace(/\n\s*/g, '')}"></button>`).join('');
$('.presets').onclick = (e) => { const i = e.target.dataset.p; if (i) set(PRESETS[i][1]); };
$('.kinds').onclick = (e) => { const k = e.target.dataset.kind; if (!k || k === g.kind) return; g.kind = k; chosen = k === 'mesh' ? 1 : 0; controls(); };
$('#space').onclick = (e) => { if (e.target.dataset.space) { g.space = e.target.dataset.space; controls(); } };
$('#swatches').onclick = (e) => { const b = e.target.closest('[data-pick]'); if (b) { chosen = Number(b.dataset.pick); $('#del').disabled = g.points.length <= 3 || !chosen; sync(); } };
$('.panel').addEventListener('input', (e) => {
  const { id, value } = e.target;
  if (id === 'hex' || id === 'native') { const h = parse(value); if (h) { items()[chosen].hex = h; sync(id); } }
  if (id === 'at' && value !== '') { g.stops[chosen].at = clamp(Number(value)); sync('at'); }
  if (['angle', 'grain', 'size'].includes(id)) { g[id] = Number(value); sync(); }
});
$('#add').onclick = () => {
  if (g.kind === 'mesh') g.points.push({ hex: lchHex([0.78, 0.16, Math.random() * 360]), x: 20 + Math.random() * 60, y: 20 + Math.random() * 60 });
  else { const s = [...g.stops].sort((a, b) => a.at - b.at); let k = 0; s.forEach((v, i) => { if (s[i + 1] && s[i + 1].at - v.at > s[k + 1].at - s[k].at) k = i; }); const at = Math.round((s[k].at + s[k + 1].at) / 2); g.stops.push({ at, hex: colorAt(g, at) }); }
  chosen = items().length - 1;
  controls();
};
$('#del').onclick = () => { if ($('#del').disabled) return; items().splice(chosen, 1); chosen = Math.max(g.kind === 'mesh' ? 1 : 0, chosen - 1); controls(); };
$('#random').onclick = () => {
  const h = Math.random() * 360, dir = Math.random() < 0.5 ? 1 : -1, c = (i, L) => lchHex([L, 0.13 + Math.random() * 0.1, (h + dir * i * (34 + Math.random() * 26) + 720) % 360]);
  flush();
  if (g.kind === 'mesh') { const spots = [[12, 14], [88, 16], [84, 90], [12, 88]]; g.points = [{ hex: c(1.5, 0.7), x: 50, y: 50 }, ...spots.map(([x, y], i) => ({ hex: c(i, 0.45 + Math.random() * 0.45), x: x + Math.random() * 14 - 7, y: y + Math.random() * 14 - 7 }))]; } else {
    const L = [0.42, 0.68, 0.9];
    if (Math.random() < 0.5) L.reverse();
    g.stops = L.map((l, i) => ({ at: i * 50, hex: c(i, l) }));
    if (g.kind === 'conic') g.stops[2].hex = g.stops[0].hex;
    if (g.kind === 'linear') g.angle = Math.round(Math.random() * 23) * 15;
  }
  controls();
};
$('#undo').onclick = () => { flush(); if (!past.length) return; g = JSON.parse(past.pop()); mark = JSON.stringify(g); store('pereliv', g); controls(); };
$('#formats').onclick = (e) => { if (!e.target.dataset.f) return; format = e.target.dataset.f; $$('#formats button').forEach((b) => b.setAttribute('aria-pressed', b === e.target)); codeView(); };
$('#copyCode').onclick = () => copy(codeText(), format === 'svg' ? 'SVG скопирован' : 'CSS скопирован');
$('#svgFile').onclick = () => give(new Blob([svg(g)], { type: 'image/svg+xml' }), 'gradient.svg');
$('#png').onclick = async () => {
  const [w, h] = $('#dims').value.split('x').map(Number), c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), g, w, h);
  c.toBlob((b) => (b ? give(b, `gradient-${w}x${h}.png`) : toast('Не хватило памяти, возьмите размер поменьше')));
};
$('#hide').onclick = () => { const off = $('#dots').hidden = !$('#dots').hidden; $('h1').hidden = off; $('#hide').setAttribute('aria-pressed', off); };
addEventListener('keydown', (e) => {
  if (e.target.closest('input,textarea,select')) return;
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); $('#undo').click(); }
  if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); $('#random').click(); }
});
new ResizeObserver(draw).observe($('.stage'));
icons();
controls();
