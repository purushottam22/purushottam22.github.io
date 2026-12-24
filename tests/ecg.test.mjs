import test from 'node:test';
import assert from 'node:assert/strict';
import { FS, Generator, Detector, measure } from '../js/ecg.js';
import { step, period } from '../js/arnold.js';
import { index } from '../js/search.js';
import { passages } from '../js/data.js';

const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

for (const rhythm of ['sinus', 'afib', 'pvc']) for (const bpm of [45, 72, 110, 140]) for (const noise of [0, 0.15, 0.6])
  test(`${rhythm} at ${bpm} bpm, noise ${noise}`, () => {
    const g = new Generator(seeded(7)), d = new Detector(), truth = [], found = [];
    Object.assign(g, { rhythm, bpm, noise });
    for (let i = 0; i < 60 * FS; i++) { const r = d.push(g.sample()); if (r >= 0) found.push(r); }
    truth.push(...g.truth.filter(t => t > FS && t < 59 * FS));
    const near = (a, list) => list.some(b => Math.abs(a - b) <= 0.075 * FS);
    const hit = truth.filter(t => near(t, found)).length / truth.length;
    const real = found.filter(f => f > FS && f < 59 * FS), right = real.filter(f => near(f, g.truth)).length / real.length;
    assert.ok(hit > 0.95 && right > 0.95, `sensitivity ${hit.toFixed(3)}, precision ${right.toFixed(3)}`);
    if (rhythm === 'sinus') assert.ok(Math.abs(measure(found).bpm - bpm) < 4);
  });

test('cat map returns after its period', () => {
  const N = 124, src = Uint32Array.from({ length: N * N }, (_, i) => i);
  assert.equal(period(N), 15);
  let a = src; for (let i = 0; i < 15; i++) { a = step(a, N); if (i < 14) assert.notDeepEqual(a, src); }
  assert.deepEqual(a, src);
});

test('search finds the right passage', () => {
  const find = index(passages);
  for (const [q, id] of [['Has he worked with ECG?', 'ecg'], ['rag experience', 'rag'], ['which papers has he published', 'papers'], ['where did he study', 'education'], ['how do I hire him', 'contact'], ['gpu profiling', 'gpu'], ['blockchain', 'cert'], ['multi agent systems', 'agents'], ['What programming languages?', 'skills'], ['lung sounds', 'breath'], ['house prices', 'estate']])
    assert.equal(find(q)[0]?.doc.id, id, q);
  assert.equal(find('zebra pancake').length, 0);
  assert.equal(find('<b>zebra').length, 0);
});
