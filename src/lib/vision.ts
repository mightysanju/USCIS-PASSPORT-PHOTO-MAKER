import type { FaceLandmarker, ImageSegmenter, NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { FaceReading, Reading, WallReading } from './checks';

/** Everything loads from this site, so a photo check never contacts another server. */
const base = import.meta.env.BASE_URL;
let ready: Promise<{ faces: FaceLandmarker; people: ImageSegmenter }> | null = null;

async function load() {
  const v = await import('@mediapipe/tasks-vision');
  const files = await v.FilesetResolver.forVisionTasks(`${base}wasm`);
  const make = async (delegate: 'GPU' | 'CPU') => {
    const faces = await v.FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${base}models/face_landmarker.task`, delegate },
      runningMode: 'IMAGE',
      numFaces: 2,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    });
    const people = await v.ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${base}models/selfie_segmenter.tflite`, delegate },
      runningMode: 'IMAGE',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });
    return { faces, people };
  };
  try {
    return await make('GPU');
  } catch {
    return make('CPU');
  }
}

export function loadVision() {
  ready ??= load().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

export interface Mask { data: Float32Array; w: number; h: number }

const LIVE_SIZE = 480;
const work = () => document.createElement('canvas');
let shared: HTMLCanvasElement | null = null;

function shrink(src: CanvasImageSource, w: number, h: number, canvas: HTMLCanvasElement) {
  const k = Math.min(1, LIVE_SIZE / Math.max(w, h));
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return ctx;
}

const luma = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

function patch(img: ImageData, p: NormalizedLandmark, r: number) {
  const cx = Math.round(p.x * img.width);
  const cy = Math.round(p.y * img.height);
  let sum = 0, n = 0, hot = 0;
  for (let y = Math.max(0, cy - r); y <= Math.min(img.height - 1, cy + r); y++) {
    for (let x = Math.max(0, cx - r); x <= Math.min(img.width - 1, cx + r); x++) {
      const l = luma(img.data, (y * img.width + x) * 4);
      sum += l;
      n++;
      if (l > 250) hot++;
    }
  }
  return { mean: n ? sum / n : 0, hot: n ? hot / n : 0 };
}

/** Walks up from the forehead through the person mask to find the top of the hair. */
function findCrown(mask: Mask | null, lm: NormalizedLandmark[]) {
  const top = lm[10].y;
  const guess = top - (lm[152].y - top) * 0.22;
  if (!mask) return Math.max(0, guess);
  let best = top;
  for (const off of [-0.18, -0.09, 0, 0.09, 0.18]) {
    const x = Math.round((lm[10].x + off * (lm[454].x - lm[234].x)) * mask.w);
    if (x < 0 || x >= mask.w) continue;
    let y = Math.round(top * mask.h);
    while (y > 0 && mask.data[(y - 1) * mask.w + x] > 0.5) y--;
    best = Math.min(best, y / mask.h);
  }
  return best;
}

function readWall(img: ImageData, mask: Mask, f: FaceReading, sx: number, sy: number): WallReading | null {
  const headH = (f.chin - f.crown) * sy;
  const x0 = Math.max(0, Math.floor(f.cx * sx - headH * 0.85));
  const x1 = Math.min(img.width - 1, Math.ceil(f.cx * sx + headH * 0.85));
  const y0 = Math.max(0, Math.floor(f.crown * sy - headH * 0.2));
  const y1 = Math.min(img.height - 1, Math.ceil(f.chin * sy));
  const gap = Math.max(4, Math.round(headH * 0.05));
  const clear = (x: number, y: number) => {
    const mx = Math.min(mask.w - 1, Math.max(0, Math.round((x / img.width) * mask.w)));
    const my = Math.min(mask.h - 1, Math.max(0, Math.round((y / img.height) * mask.h)));
    return mask.data[my * mask.w + mx] < 0.1;
  };
  let n = 0, s = 0, s2 = 0, r = 0, g = 0, b = 0;
  for (let y = y0; y <= y1; y += 3) {
    for (let x = x0; x <= x1; x += 3) {
      if (!clear(x, y) || !clear(x - gap, y) || !clear(x + gap, y) || !clear(x, y + gap)) continue;
      const i = (y * img.width + x) * 4;
      const l = luma(img.data, i);
      n++;
      s += l;
      s2 += l * l;
      r += img.data[i];
      g += img.data[i + 1];
      b += img.data[i + 2];
    }
  }
  if (n < 60) return null;
  const mean = s / n;
  return {
    luma: mean,
    spread: Math.sqrt(Math.max(0, s2 / n - mean * mean)),
    tint: (Math.max(r, g, b) - Math.min(r, g, b)) / n,
  };
}

export async function segment(canvas: HTMLCanvasElement): Promise<Mask | null> {
  const { people } = await loadVision();
  const res = people.segment(canvas);
  const m = res.confidenceMasks?.[0];
  const out = m ? { data: new Float32Array(m.getAsFloat32Array()), w: m.width, h: m.height } : null;
  res.close();
  return out;
}

/**
 * Measures one frame. Pass the previous mask to skip segmentation on fast live frames.
 */
export async function read(
  src: CanvasImageSource,
  w: number,
  h: number,
  oldMask?: Mask | null,
): Promise<{ reading: Reading; mask: Mask | null }> {
  const { faces } = await loadVision();
  shared ??= work();
  const ctx = shrink(src, w, h, shared);
  const res = faces.detect(shared);
  const lm = res.faceLandmarks[0];
  if (!lm) return { reading: { w, h, faces: 0, face: null, wall: null }, mask: null };

  const mask = oldMask ?? (await segment(shared));
  const img = ctx.getImageData(0, 0, shared.width, shared.height);
  const shapes = new Map(res.faceBlendshapes[0]?.categories.map((c) => [c.categoryName, c.score]));
  const m = res.facialTransformationMatrixes[0]?.data;
  const deg = 180 / Math.PI;
  // Iris centers: 468 is on the image's left, 473 on its right.
  const [a, b] = lm[468].x < lm[473].x ? [lm[468], lm[473]] : [lm[473], lm[468]];
  const r = Math.max(2, Math.round((lm[454].x - lm[234].x) * shared.width * 0.07));
  const imgLeft = patch(img, lm[50], r);
  const imgRight = patch(img, lm[280], r);
  const brow = patch(img, lm[151], r);

  const face: FaceReading = {
    cx: ((lm[234].x + lm[454].x) / 2) * w,
    crown: findCrown(mask, lm) * h,
    chin: lm[152].y * h,
    eyeY: ((a.y + b.y) / 2) * h,
    roll: Math.atan2((b.y - a.y) * h, (b.x - a.x) * w) * deg,
    yaw: m ? Math.atan2(m[8], m[10]) * deg : 0,
    pitch: m ? Math.atan2(m[9], Math.hypot(m[8], m[10])) * deg : 0,
    blink: Math.max(shapes.get('eyeBlinkLeft') ?? 0, shapes.get('eyeBlinkRight') ?? 0),
    mouthOpen: shapes.get('jawOpen') ?? 0,
    smile: ((shapes.get('mouthSmileLeft') ?? 0) + (shapes.get('mouthSmileRight') ?? 0)) / 2,
    sideLight: (imgRight.mean - imgLeft.mean) / Math.max(1, imgRight.mean, imgLeft.mean),
    glare: (imgLeft.hot + imgRight.hot + brow.hot) / 3,
  };
  const wall = mask ? readWall(img, mask, face, shared.width / w, shared.height / h) : null;
  return { reading: { w, h, faces: res.faceLandmarks.length, face, wall }, mask };
}
