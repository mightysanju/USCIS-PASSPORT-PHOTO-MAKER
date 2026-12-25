import type { Mask } from './vision';

/** Mean of each value's (2r+1)² neighborhood, using running sums. */
function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let s = 0;
    for (let i = -r; i <= r; i++) s += src[o + Math.min(w - 1, Math.max(0, i))];
    for (let x = 0; x < w; x++) {
      tmp[o + x] = s / n;
      s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += tmp[Math.min(h - 1, Math.max(0, i)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = s / n;
      s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

function resizeMask(m: Mask, w: number, h: number) {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.max(0, Math.min(m.h - 1, ((y + 0.5) * m.h) / h - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(m.h - 1, y0 + 1);
    for (let x = 0; x < w; x++) {
      const fx = Math.max(0, Math.min(m.w - 1, ((x + 0.5) * m.w) / w - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(m.w - 1, x0 + 1);
      const a = m.data[y0 * m.w + x0] * (x1 === x0 ? 1 : x1 - fx) + (x1 === x0 ? 0 : m.data[y0 * m.w + x1] * (fx - x0));
      const b = m.data[y1 * m.w + x0] * (x1 === x0 ? 1 : x1 - fx) + (x1 === x0 ? 0 : m.data[y1 * m.w + x1] * (fx - x0));
      out[y * w + x] = a + (b - a) * (fy - y0);
    }
  }
  return out;
}

/**
 * Finds gaps in the mask that are fully surrounded by the person, such as a missed patch of hair.
 * Returns a region number per pixel, 0 for none.
 */
function enclosedGaps(m: Float32Array, w: number, h: number) {
  const id = new Int32Array(w * h);
  const stack: number[] = [];
  let next = 0;
  for (let start = 0; start < m.length; start++) {
    if (m[start] >= 0.5 || id[start]) continue;
    const region = ++next;
    const seen: number[] = [];
    let open = false;
    id[start] = region;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop()!;
      seen.push(i);
      const x = i % w;
      if (x === 0 || x === w - 1 || i < w) open = true;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < m.length && !id[j] && m[j] < 0.5) {
          id[j] = region;
          stack.push(j);
        }
      }
    }
    if (open) for (const i of seen) id[i] = -1;
  }
  for (let i = 0; i < id.length; i++) if (id[i] < 0) id[i] = 0;
  return id;
}

/**
 * Cuts a person out of their background, in place.
 *
 * The person mask is only accurate to a few pixels. Near its edge, each pixel is compared with
 * the wall next to it: wall-colored pixels are removed, and wall color that has bled into hair
 * and shoulders is taken out. Pixels well inside the person are never touched.
 */
export function matte(rgba: Uint8ClampedArray, w: number, h: number, mask: Mask, cut: number, feather: number) {
  const m = boxBlur(resizeMask(mask, w, h), w, h, Math.max(1, Math.round(w / 300)));
  const size = w * h;
  const band = Math.max(3, Math.round(Math.min(w, h) * 0.022));

  // Treat enclosed gaps as part of the person, then reopen the ones that show the wall.
  const gaps = enclosedGaps(m, w, h);
  const soft0 = m.slice();
  for (let i = 0; i < size; i++) if (gaps[i]) m[i] = 1;

  // How much sure person (or sure wall) surrounds each pixel.
  const inside = new Float32Array(size);
  for (let i = 0; i < size; i++) inside[i] = m[i] > 0.5 ? 1 : 0;
  const near = boxBlur(inside, w, h, band);
  const wall = new Float32Array(size);
  const core = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    wall[i] = near[i] < 0.002 ? 1 : 0;
    core[i] = near[i] > 0.998 ? 1 : 0;
  }
  const reach = band * 3;
  const mean = (weight: Float32Array, sum: Float32Array, c: number) => {
    const t = new Float32Array(size);
    for (let i = 0; i < size; i++) t[i] = weight[i] * rgba[i * 4 + c];
    const b = boxBlur(t, w, h, reach);
    for (let i = 0; i < size; i++) b[i] = sum[i] > 1e-4 ? b[i] / sum[i] : -1;
    return b;
  };
  const wallSum = boxBlur(wall, w, h, reach);
  const coreSum = boxBlur(core, w, h, reach);
  const W = [0, 1, 2].map((c) => mean(wall, wallSum, c));
  const P = [0, 1, 2].map((c) => mean(core, coreSum, c));

  const totals = new Map<number, [n: number, off: number]>();
  for (let i = 0; i < size; i++) {
    if (!gaps[i]) continue;
    const t = totals.get(gaps[i]) ?? [0, 0];
    t[0]++;
    t[1] += W[0][i] < 0 ? 255 : Math.hypot(...[0, 1, 2].map((c) => rgba[i * 4 + c] - W[c][i]));
    totals.set(gaps[i], t);
  }
  for (let i = 0; i < size; i++) {
    const t = gaps[i] ? totals.get(gaps[i])! : null;
    if (t && t[1] / t[0] < 20) {
      m[i] = soft0[i];
      core[i] = 0;
    }
  }

  const alpha = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    if (core[i]) { alpha[i] = 1; continue; }
    if (wall[i]) continue;
    const t = Math.max(0, Math.min(1, (m[i] - (cut - 0.16)) / 0.32));
    const soft = t * t * (3 - 2 * t);
    alpha[i] = soft;
    if (W[0][i] < 0 || P[0][i] < 0) continue;
    let d = 0;
    let gap = 0;
    for (let c = 0; c < 3; c++) {
      d += (rgba[i * 4 + c] - W[c][i]) ** 2;
      gap += (P[c][i] - W[c][i]) ** 2;
    }
    d = Math.sqrt(d);
    gap = Math.sqrt(gap);
    // When clothes or hair match the wall, color can't tell them apart. Trust the mask there.
    const trust = Math.max(0, Math.min(1, (gap - 25) / 35));
    const byColor = Math.max(0, Math.min(1, (d - 8) / (0.55 * gap)));
    const allowed = Math.max(0, Math.min(1, (m[i] - (cut - 0.5)) / 0.25));
    alpha[i] = soft * (1 - trust) + byColor * allowed * trust;
  }

  // Hair can match a dark patch of wall. Close small holes unless they really show the wall.
  const holes = enclosedGaps(alpha, w, h);
  const found = new Map<number, [n: number, off: number]>();
  for (let i = 0; i < size; i++) {
    if (!holes[i]) continue;
    const t = found.get(holes[i]) ?? [0, 0];
    t[0]++;
    t[1] += W[0][i] < 0 ? 255 : Math.hypot(...[0, 1, 2].map((c) => rgba[i * 4 + c] - W[c][i]));
    found.set(holes[i], t);
  }
  const closed = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const t = holes[i] ? found.get(holes[i])! : null;
    if (t && t[0] < size * 0.01 && t[1] / t[0] > 20) closed[i] = 1;
  }
  const rim = boxBlur(closed, w, h, 2);
  for (let i = 0; i < size; i++) if (rim[i] > 0) alpha[i] = 1;

  const r = Math.round((feather / 10) * (w / 130));
  const last = r > 0 ? boxBlur(alpha, w, h, r) : alpha;
  for (let i = 0; i < size; i++) {
    // Soften inward only, so feathering never brings the old wall back.
    const a = r > 0 ? Math.min(alpha[i], Math.max(0, Math.min(1, last[i] * 2 - 0.9))) : alpha[i];
    if (a > 0.02 && a < 0.995 && W[0][i] >= 0) {
      for (let c = 0; c < 3; c++) rgba[i * 4 + c] = (rgba[i * 4 + c] - (1 - a) * W[c][i]) / a;
    }
    rgba[i * 4 + 3] = a * 255;
  }
}
