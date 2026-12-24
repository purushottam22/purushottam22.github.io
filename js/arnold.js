// Arnold's cat map on an N x N image: (x, y) -> (x + y, x + 2y) mod N.
// It only moves pixels, so repeating it always brings the image back.
export function step(src, N) {
  const out = new Uint32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[((x + 2 * y) % N) * N + (x + y) % N] = src[y * N + x];
  return out;
}
export function period(N) {
  let a = 1, b = 1, c = 1, d = 2, k = 1;
  while (!(a === 1 && b === 0 && c === 0 && d === 1)) {
    [a, b, c, d] = [(a + b) % N, (a + 2 * b) % N, (c + d) % N, (c + 2 * d) % N]; k++;
  }
  return k;
}
