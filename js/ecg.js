// Synthetic ECG generator and streaming R-peak detector (after Pan & Tompkins, 1985).
// No dependencies, no network. Shared by the page and by tests/ecg.test.mjs.
export const FS = 250;

// Each wave: [centre in seconds from the R peak, width in seconds, height in mV]
const NORMAL = [[-0.17, 0.022, 0.14], [-0.028, 0.009, -0.12], [0, 0.0105, 1.15], [0.03, 0.01, -0.26], [0.24, 0.045, 0.3]];
const NO_P = NORMAL.slice(1);
const PVC = [[-0.045, 0.028, -0.2], [0, 0.034, 1.35], [0.085, 0.036, -0.45], [0.3, 0.06, -0.34]];

export class Generator {
  constructor(random = Math.random) {
    this.random = random;
    this.rhythm = 'sinus'; this.bpm = 72; this.noise = 0.15;
    this.n = 0; this.next = 0.5; this.beats = []; this.count = 0;
    this.truth = []; // sample index of every true R peak
  }
  schedule() {
    const rr = 60 / this.bpm, u = this.random();
    this.count++;
    let waves = NORMAL, gap = rr * (0.98 + 0.04 * u);
    if (this.rhythm === 'afib') { waves = NO_P; gap = rr * (0.62 + 0.76 * u); }
    if (this.rhythm === 'pvc') {
      const k = this.count % 5;
      if (k === 3) gap = rr * 0.68;                      // the early beat comes next
      if (k === 4) { waves = PVC; gap = rr * 1.32; }     // then a compensatory pause
    }
    // Intervals shorten as the rate rises
    const f = Math.min(1, Math.sqrt(rr / 0.83));
    this.beats.push({ t: this.next, f, waves });
    this.truth.push(Math.round(this.next * FS));
    if (this.truth.length > 200) this.truth.shift();
    this.next += Math.max(0.28, gap);
  }
  sample() {
    const t = this.n / FS;
    while (this.next < t + 1) this.schedule();
    while (this.beats.length && this.beats[0].t < t - 1) this.beats.shift();
    let v = 0;
    for (const b of this.beats) for (const [c, w, h] of b.waves) {
      const far = Math.abs(c) > 0.1, z = (t - b.t - c * (far ? b.f : 1)) / (w * (far ? b.f : 1));
      if (z > -5 && z < 5) v += h * Math.exp(-z * z / 2);
    }
    if (this.rhythm === 'afib') v += 0.035 * Math.sin(38 * t) + 0.03 * Math.sin(45.7 * t + Math.sin(3 * t));
    const k = this.noise;
    v += k * (0.3 * Math.sin(1.7 * t) + 0.13 * Math.sin(2 * Math.PI * 50 * t) + 0.3 * (this.random() + this.random() - 1));
    this.n++;
    return v;
  }
}

function biquad(type, f) {
  const w = 2 * Math.PI * f / FS, c = Math.cos(w), a = Math.sin(w) / Math.SQRT2, a0 = 1 + a;
  const b = type === 'low' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -1 - c, (1 + c) / 2];
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x => {
    const y = (b[0] * x + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}
const chain = (...f) => x => f.reduce((v, g) => g(v), x);
export const displayFilter = () => chain(biquad('high', 0.5), biquad('low', 28));

export class Detector {
  constructor() {
    this.band = chain(biquad('high', 5), biquad('low', 15));
    this.n = 0; this.size = 512;
    this.bp = new Float64Array(this.size); this.sq = new Float64Array(this.size);
    this.win = Math.round(0.12 * FS); this.sum = 0;
    this.top = 0; this.topAt = 0; this.spk = 0; this.npk = 0; this.last = -FS; this.peaks = [];
  }
  // Feed one raw sample. Returns the sample index of a newly found R peak, or -1.
  push(x) {
    const n = this.n++, m = this.size, at = i => this.bp[(i + m) % m];
    this.bp[n % m] = this.band(x);
    const d = (2 * at(n) + at(n - 1) - at(n - 3) - 2 * at(n - 4)) / 8;
    this.sum += (this.sq[n % m] = d * d) - (n >= this.win ? this.sq[(n - this.win) % m] : 0);
    if (n < FS * 0.3) return -1;                        // let the filters settle
    if (this.sum > this.top) { this.top = this.sum; this.topAt = n; }
    if (this.sum > this.top * 0.5 && n - this.topAt < 0.2 * FS) return -1;
    const top = this.top, end = this.topAt;
    this.top = this.sum; this.topAt = n;
    if (!this.spk) this.spk = top;
    // If nothing was found for a long time, relax the threshold
    const slack = n - this.last > 1.8 * FS ? 0.4 : 1;
    if (top > (this.npk + 0.3 * (this.spk - this.npk)) * slack && end - this.last > 0.26 * FS) {
      this.spk += 0.125 * (top - this.spk);
      let r = end, best = 0;
      for (let i = end - this.win - 10; i <= end; i++) if (Math.abs(at(i)) > best) { best = Math.abs(at(i)); r = i; }
      this.last = end;
      this.peaks.push(r); if (this.peaks.length > 200) this.peaks.shift();
      return r;
    }
    this.npk += 0.125 * (top - this.npk);
    return -1;
  }
}

// Rate (bpm) and beat-to-beat variation (%) over the latest intervals
export function measure(peaks, keep = 12) {
  const p = peaks.slice(-keep - 1), rr = p.slice(1).map((v, i) => (v - p[i]) / FS);
  if (rr.length < 3) return null;
  const mean = rr.reduce((a, b) => a + b) / rr.length;
  const sd = Math.sqrt(rr.reduce((a, b) => a + (b - mean) ** 2, 0) / rr.length);
  return { bpm: 60 / mean, cv: 100 * sd / mean };
}
