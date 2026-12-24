import { FS, Generator, Detector, displayFilter, measure } from './ecg.js';
import { step, period } from './arnold.js';
import { index } from './search.js';
import { projects, code, papers, talks, passages } from './data.js';

const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- Lists ---------- */
$('projects').innerHTML = projects.map(p => `<article class="job" data-area="${p.area}">
  <div><h3>${p.title}</h3><small>${p.area}</small></div>
  <div><p>${p.text}</p><ul>${p.did.map(d => `<li>${d}</li>`).join('')}</ul><p class="tech">${p.tech.join(', ')}</p></div></article>`).join('');
$('areas').innerHTML = ['All', ...new Set(projects.map(p => p.area))].map((a, i) => `<button type="button" aria-pressed="${!i}">${a}</button>`).join('');
$('areas').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('areas').children) x.setAttribute('aria-pressed', x === b);
  for (const j of $('projects').children) j.hidden = b.textContent !== 'All' && j.dataset.area !== b.textContent;
};
const item = p => `<li><time>${p.year}</time><div>${p.url ? `<a href="${p.url}">${p.title}</a>` : p.title}<small>${p.where}</small></div></li>`;
$('papers').innerHTML = papers.map(item).join('');
$('talks').innerHTML = talks.map(item).join('');
$('code').innerHTML = code.map(c => `<a href="${c.url}"><b>${c.title}</b><p>${c.text}</p></a>`).join('');

/* ---------- ECG monitor ---------- */
const canvas = $('ecg'), ctx = canvas.getContext('2d');
const PX = 150;                                  // pixels per second
let gen, det, filt, raw, view, start, W = 0, H = 0, colours, paper;
let running = !still, changedAt = 0;
const store = 60 * FS;

function feed() {
  const i = gen.n % store, x = gen.sample();
  raw[i] = x; view[i] = filt(x); det.push(x);
}
function boot() {
  gen = new Generator(); det = new Detector(); filt = displayFilter();
  raw = new Float32Array(store); view = new Float32Array(store);
  read();
  const secs = Math.max(8, Math.ceil(innerWidth / PX) + 2);
  for (let i = 0; i < secs * FS; i++) feed();    // begin with a full screen
}
function read() {
  gen.rhythm = document.querySelector('[name=rhythm]:checked').value;
  gen.bpm = +$('bpm').value; gen.noise = $('noise').value / 100;
}
const css = name => { const s = document.createElement('i'); s.style.color = `var(${name})`; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
function size() {
  const r = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  colours = { bg: css('--paper'), fine: css('--fine'), bold: css('--bold'), trace: css('--trace'), mark: css('--mark') };
  canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
  // Chart paper: small squares are 0.04 s and large ones 0.2 s, as on a real ECG strip
  paper = document.createElement('canvas'); paper.width = W * r; paper.height = H * r;
  const g = paper.getContext('2d'); g.scale(r, r);
  g.fillStyle = colours.bg; g.fillRect(0, 0, W, H);
  const q = PX * 0.04;
  for (const [every, c] of [[1, colours.fine], [5, colours.bold]]) {
    g.strokeStyle = c; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x < W; x += q * every) { g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, H); }
    for (let y = 0; y < H; y += q * every) { g.moveTo(0, Math.round(y) + .5); g.lineTo(W, Math.round(y) + .5); }
    g.stroke();
  }
  draw();
}
// Sweep like a bedside monitor: new signal overwrites the old from left to right.
function draw() {
  const span = Math.floor(W / PX * FS), head = gen.n - 1, pos = head % span, gap = Math.round(0.12 * FS);
  const buf = $('filter').checked ? view : raw, X = i => (i % span) / FS * PX, Y = v => H * 0.66 - v * H * 0.4;
  ctx.drawImage(paper, 0, 0, W, H);
  ctx.strokeStyle = colours.trace; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.beginPath();
  const first = Math.max(0, head - span + gap + 1);
  for (let i = first; i <= head; i++) (i === first || i % span === 0) ? ctx.moveTo(X(i), Y(buf[i % store])) : ctx.lineTo(X(i), Y(buf[i % store]));
  ctx.stroke();
  ctx.fillStyle = colours.mark;
  for (let r of det.peaks) {
    if (r < first) continue;
    // The detector's filter shifts beats slightly, so snap to the peak that is drawn
    let best = r; for (let i = r - 18; i <= Math.min(r + 10, head); i++) if (buf[(i + store) % store] > buf[(best + store) % store]) best = i;
    if (best < first) continue;
    const x = X(best), y = Y(buf[best % store]) - 9;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y - 12); ctx.lineTo(x + 7, y - 12); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(X(head), Y(buf[head % store]), 5, 0, 7); ctx.fill();
}
function report() {
  const fresh = det.peaks.filter(p => p > changedAt), m = measure(fresh);
  $('rate').textContent = m ? Math.round(m.bpm) : '–';
  $('vary').textContent = m ? m.cv.toFixed(0) : '–';
  $('says').textContent = !m || fresh.length < 6 ? 'Listening' : m.cv > 7 ? 'Irregular rhythm' : m.bpm > 100 ? 'Regular, fast' : m.bpm < 60 ? 'Regular, slow' : 'Regular rhythm';
}
let last = 0, owed = 0, seen = true, tick = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - last) / 1000); last = t;
  if (!running || !seen) return;
  owed += dt * FS;
  while (owed >= 1) { feed(); owed--; }
  draw();
  if (t - tick > 400) { tick = t; report(); }
}
function changed() {
  read(); gen.beats = gen.beats.filter(b => b.t < gen.n / FS + 0.25);
  gen.next = (gen.beats.at(-1)?.t ?? gen.n / FS) + 60 / gen.bpm;
  gen.truth = [];
  changedAt = gen.n;
  if (!running) { for (let i = 0; i < 12 * FS; i++) feed(); draw(); }
  report();
}
boot(); size(); report();
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(canvas);
for (const el of document.querySelectorAll('[name=rhythm]')) el.onchange = changed;
$('bpm').oninput = changed;
$('noise').oninput = () => { read(); if (!running) changed(); };
$('filter').onchange = draw;
const label = () => { $('pause').textContent = running ? 'Pause' : 'Play'; };
$('pause').onclick = () => { running = !running; label(); };
label(); requestAnimationFrame(loop);

/* ---------- Theme ---------- */
const system = matchMedia('(prefers-color-scheme: dark)');
const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
const themed = () => { $('theme').textContent = dark() ? 'Light mode' : 'Dark mode'; size(); };
$('theme').onclick = () => { root.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} themed(); };
system.onchange = themed; themed();

/* ---------- Arnold transformation ---------- */
{
  const N = 124, P = period(N), c = $('cat'), g = c.getContext('2d', { willReadFrequently: true }), img = new Image();
  let px, k = 0, timer;
  $('catBar').innerHTML = '<i></i>'.repeat(P);
  const show = () => {
    g.putImageData(new ImageData(new Uint8ClampedArray(px.buffer.slice(0)), N, N), 0, 0);
    $('catOut').textContent = k === 0 ? 'Original' : k === P ? `Step ${P}: restored` : `Step ${k} of ${P}`;
    [...$('catBar').children].forEach((b, i) => b.classList.toggle('on', i < k));
  };
  const next = () => { if (k === P) k = 0; px = step(px, N); k++; show(); };
  const stop = () => { clearInterval(timer); timer = 0; $('catRun').textContent = `Run to ${P}`; };
  img.onload = () => {
    g.drawImage(img, 0, 0, N, N); px = new Uint32Array(g.getImageData(0, 0, N, N).data.buffer);
    $('catStep').onclick = () => { stop(); next(); };
    $('catRun').onclick = () => {
      if (timer) return stop();
      $('catRun').textContent = 'Stop';
      next(); timer = setInterval(() => { next(); if (k === P) stop(); }, 450);
    };
  };
  img.src = 'assets/portrait-124.png';
}

/* ---------- Ask my résumé ---------- */
{
  const find = index(passages);
  const ask = q => {
    const hits = find(q);
    $('answers').innerHTML = hits.length ? hits.map(h => `<article class="hit"><header><b>${h.doc.title}</b><span>${Math.round(h.score * 100)}% match</span></header><p>${h.doc.text}</p><a href="${h.doc.link}">${h.doc.link[0] === '#' ? 'Go to section' : 'View code'}</a></article>`).join('')
      : '<p class="hit">Nothing in my résumé matches that. Try asking about ECG, RAG, papers or education.</p>';
  };
  $('ask').onsubmit = e => { e.preventDefault(); if ($('q').value.trim()) ask($('q').value); };
  $('tries').innerHTML = ['Which papers has he published?', 'Experience with AI agents', 'Any GPU work?'].map(t => `<button type="button">${t}</button>`).join('');
  $('tries').onclick = e => { const b = e.target.closest('button'); if (b) { $('q').value = b.textContent; ask(b.textContent); } };
  ask('ECG');
  $('q').value = 'Has he worked with ECG data?';
}
