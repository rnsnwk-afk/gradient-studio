import { mix, lab, labHex } from './color.js';
const r1 = (n) => Math.round(n * 10) / 10;
export const sorted = (g) => [...g.stops].sort((a, b) => a.at - b.at);
/** Опорные цвета с промежуточными: так переход одинаков в CSS, SVG и PNG */
export function ramp(g) {
  const s = sorted(g), out = [];
  s.forEach((a, i) => {
    out.push([a.at, a.hex]);
    const b = s[i + 1];
    if (!b || g.space === 'srgb' || b.at - a.at < 2) return;
    const n = Math.min(8, Math.ceil((b.at - a.at) / 6));
    for (let k = 1; k < n; k++) out.push([a.at + ((b.at - a.at) * k) / n, mix(a.hex, b.hex, k / n, g.space)]);
  });
  return out;
}
export const colorAt = (g, at) => {
  const s = sorted(g);
  if (at <= s[0].at) return s[0].hex;
  for (let i = 1; i < s.length; i++) if (at <= s[i].at) return mix(s[i - 1].hex, s[i].hex, (at - s[i - 1].at) / (s[i].at - s[i - 1].at || 1), g.space);
  return s.at(-1).hex;
};
export const average = (g) => { const c = (g.kind === 'mesh' ? g.points : ramp(g).map(([, hex]) => ({ hex }))).map((p) => lab(p.hex)); return labHex([0, 1, 2].map((i) => c.reduce((n, x) => n + x[i], 0) / c.length)); };
// плавное затухание пятна вместо резкого конуса
const FADE = [[0, 1], [0.15, 0.93], [0.3, 0.76], [0.45, 0.53], [0.6, 0.31], [0.75, 0.13], [0.9, 0.025], [1, 0]];
const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');
export function css(g) {
  const list = ramp(g).map(([at, hex]) => `${hex} ${r1(at)}%`).join(', '), pos = `${r1(g.x)}% ${r1(g.y)}%`;
  if (g.kind === 'linear') return `linear-gradient(${g.angle}deg, ${list})`;
  if (g.kind === 'radial') return `radial-gradient(circle farthest-corner at ${pos}, ${list})`;
  if (g.kind === 'conic') return `conic-gradient(from ${g.angle}deg at ${pos}, ${list})`;
  return g.points.slice(1).map((p) => `radial-gradient(ellipse ${r1(g.size)}% ${r1(g.size)}% at ${r1(p.x)}% ${r1(p.y)}%, ${FADE.map(([t, a]) => `${alpha(p.hex, a)} ${r1(t * 100)}%`).join(', ')})`).concat(`linear-gradient(${g.points[0].hex}, ${g.points[0].hex})`).join(',\n    ');
}
const line = (g, w, h) => { const a = ((g.angle - 90) * Math.PI) / 180, l = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), dx = (Math.cos(a) * l) / 2, dy = (Math.sin(a) * l) / 2; return [w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy]; };
const corner = (g, w, h) => { const x = (g.x * w) / 100, y = (g.y * h) / 100; return [x, y, Math.max(1, ...[[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => Math.hypot(a - x, b - y)))]; };
export function paint(ctx, g, w, h) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (g.kind === 'mesh') {
    ctx.fillStyle = g.points[0].hex;
    ctx.fillRect(0, 0, w, h);
    // в CSS первый слой верхний, поэтому на холсте рисуем с конца
    for (const p of g.points.slice(1).reverse()) {
      const f = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [t, a] of FADE) f.addColorStop(t, alpha(p.hex, a));
      ctx.setTransform((g.size / 100) * w, 0, 0, (g.size / 100) * h, (p.x * w) / 100, (p.y * h) / 100);
      ctx.fillStyle = f;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, 7);
      ctx.fill();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  } else {
    let f;
    if (g.kind === 'linear') f = ctx.createLinearGradient(...line(g, w, h));
    if (g.kind === 'radial') { const [x, y, r] = corner(g, w, h); f = ctx.createRadialGradient(x, y, 0, x, y, r); }
    if (g.kind === 'conic') f = ctx.createConicGradient(((g.angle - 90) * Math.PI) / 180, (g.x * w) / 100, (g.y * h) / 100);
    for (const [at, hex] of ramp(g)) f.addColorStop(Math.min(1, Math.max(0, at / 100)), hex);
    ctx.fillStyle = f;
    ctx.fillRect(0, 0, w, h);
  }
  if (g.grain) grain(ctx, g.grain, w, h);
}
let tile;
function grain(ctx, amount, w, h) {
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = tile.height = 256;
    const c = tile.getContext('2d'), d = c.createImageData(256, 256);
    let s = 7;
    for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
  }
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = amount / 100;
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
export function svg(g, w = 1920, h = 1080) {
  const stops = (list) => list.map(([o, c, a]) => `<stop offset="${Math.round(o * 1000) / 1000}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
  let defs, body = `<rect width="${w}" height="${h}" fill="url(#g)"/>`;
  if (g.kind === 'mesh') {
    defs = g.points.slice(1).map((p, i) => `<radialGradient id="g${i}">${stops(FADE.map(([t, a]) => [t, p.hex, a]))}</radialGradient>`).join('');
    body = `<rect width="${w}" height="${h}" fill="${g.points[0].hex}"/>` + g.points.slice(1).map((p, i) => `<ellipse cx="${r1((p.x * w) / 100)}" cy="${r1((p.y * h) / 100)}" rx="${r1((g.size * w) / 100)}" ry="${r1((g.size * h) / 100)}" fill="url(#g${i})"/>`).reverse().join('');
  } else {
    const list = stops(ramp(g).map(([at, c]) => [at / 100, c]));
    if (g.kind === 'linear') { const [a, b, c, d] = line(g, w, h).map(r1); defs = `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${list}</linearGradient>`; } else { const [x, y, r] = corner(g, w, h).map(r1); defs = `<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${list}</radialGradient>`; }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${body}</svg>`;
}
