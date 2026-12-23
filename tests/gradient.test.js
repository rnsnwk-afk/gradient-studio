import test from 'node:test';
import assert from 'node:assert/strict';
import { css, svg, ramp, colorAt } from '../gradient.js';
const g = { kind: 'linear', angle: 90, x: 50, y: 50, size: 70, space: 'oklab', stops: [{ at: 100, hex: '#ffff00' }, { at: 0, hex: '#0000ff' }], points: [{ hex: '#ffffff', x: 0, y: 0 }, { hex: '#ff0000', x: 10, y: 20 }] };
test('цвета идут по порядку, концы точные', () => { const r = ramp(g); assert.deepEqual([r[0], r.at(-1)], [[0, '#0000ff'], [100, '#ffff00']]); assert.ok(r.every((s, i) => !i || s[0] > r[i - 1][0])); });
test('обычный переход остаётся из двух цветов', () => { assert.equal(css({ ...g, space: 'srgb' }), 'linear-gradient(90deg, #0000ff 0%, #ffff00 100%)'); });
test('цвет в точке', () => { assert.equal(colorAt(g, 0), '#0000ff'); assert.equal(colorAt(g, 100), '#ffff00'); assert.equal(colorAt({ ...g, space: 'srgb' }, 50), '#808080'); });
test('совпавшие точки не ломают расчёт', () => { const s = { ...g, stops: [{ at: 50, hex: '#111111' }, { at: 50, hex: '#eeeeee' }] }; assert.doesNotMatch(css(s) + svg(s), /NaN/); });
test('SVG без пустых чисел', () => { for (const kind of ['linear', 'radial', 'mesh']) assert.doesNotMatch(svg({ ...g, kind }), /NaN|undefined/); });
