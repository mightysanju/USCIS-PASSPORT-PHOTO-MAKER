import type { DocSpec } from './specs';

export interface HeadBox { cx: number; crown: number; chin: number; eyeY: number }
export interface Crop { x: number; y: number; w: number; h: number }
export type CropProblem = 'closer' | 'back' | 'center' | 'raise' | 'lower';
export type CropPlan = { crop: Crop; problem: CropProblem | null };

const mid = ([a, b]: readonly [number, number]) => (a + b) / 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function cropRatios(crop: Crop, head: HeadBox) {
  return {
    head: (head.chin - head.crown) / crop.h,
    eyes: 1 - (head.eyeY - crop.y) / crop.h,
  };
}

/** Smallest crop height we accept, so the file is never blown up from too few pixels. */
export function minCropHeight(w: number, h: number, spec: DocSpec) {
  const want = Array.isArray(spec.width) ? spec.width[0] : Math.min(spec.width, 600);
  return Math.min(want / spec.aspect, 0.8 * Math.min(h, w / spec.aspect));
}

/**
 * Finds a crop that meets the document's head and eye rules without leaving the frame.
 * All values are in source pixels. When no crop fits, returns the closest one and what to fix.
 */
export function planCrop(w: number, h: number, head: HeadBox, spec: DocSpec): CropPlan {
  const headH = head.chin - head.crown;
  const target = mid(spec.head);
  const maxH = Math.min(h, w / spec.aspect);
  const margin = 0.01;
  const lo = spec.head[0] + margin;
  const hi = spec.head[1] - margin;

  let ratios: number[] = [];
  for (let r = lo; r <= hi + 1e-9; r += 0.01) ratios.push(r);
  ratios = ratios.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));

  for (const r of ratios) {
    const ch = headH / r;
    const cw = ch * spec.aspect;
    if (ch > maxH) continue;
    const x = head.cx - cw / 2;
    if (x < 0 || x + cw > w) continue;
    // Keep space above the hair, and the eyes inside their band.
    const yMax = Math.min(h - ch, head.crown - 0.03 * ch, head.eyeY - (1 - spec.eyes[1] + 0.005) * ch);
    const yMin = Math.max(0, head.eyeY - (1 - spec.eyes[0] - 0.005) * ch);
    if (yMin > yMax) continue;
    const y = clamp(head.eyeY - (1 - mid(spec.eyes)) * ch, yMin, yMax);
    const tooSmall = ch < minCropHeight(w, h, spec) * 0.98;
    return { crop: { x, y, w: cw, h: ch }, problem: tooSmall ? 'closer' : null };
  }

  const ch = clamp(headH / target, 1, maxH);
  const cw = ch * spec.aspect;
  const wantX = head.cx - cw / 2;
  const wantY = head.eyeY - (1 - mid(spec.eyes)) * ch;
  const crop = { x: clamp(wantX, 0, w - cw), y: clamp(wantY, 0, h - ch), w: cw, h: ch };
  let problem: CropProblem = 'back';
  if (headH / hi <= maxH) {
    const offX = Math.abs(crop.x - wantX);
    const offY = Math.abs(crop.y - wantY);
    // Head too near the top of the frame: the camera has to be raised to bring it down.
    problem = offX > offY ? 'center' : wantY < 0 ? 'raise' : 'lower';
  }
  return { crop, problem };
}

/** Applies a manual zoom and shift, staying inside the frame. */
export function adjustCrop(base: Crop, w: number, h: number, zoom: number, dx: number, dy: number): Crop {
  const aspect = base.w / base.h;
  const nh = Math.min(base.h / zoom, h, w / aspect);
  const nw = nh * aspect;
  return {
    x: clamp(base.x + base.w / 2 + dx - nw / 2, 0, w - nw),
    y: clamp(base.y + base.h / 2 + dy - nh / 2, 0, h - nh),
    w: nw,
    h: nh,
  };
}
