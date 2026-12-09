import { FaceDetectionResult } from '../types/photo';

export interface SegmentationOutput {
  width: number;
  height: number;
  // Confidence values [0..1] per pixel (1 = foreground person, 0 = background)
  confidenceMask: Float32Array;
  face: FaceDetectionResult;
  engine: 'mediapipe' | 'fallback';
}

let cachedVisionResolver: unknown = null;
let cachedSegmenter: unknown = null;
let cachedFaceDetector: unknown = null;
let mediapipeFailed = false;

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const SEGMENTER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite';

async function loadMediaPipeModels(): Promise<{
  segmenter: {
    segment: (
      img: HTMLImageElement | HTMLCanvasElement,
      cb?: (result: { confidenceMasks?: Array<{ getAsFloat32Array: () => Float32Array; width: number; height: number }>; close: () => void }) => void
    ) => { confidenceMasks?: Array<{ getAsFloat32Array: () => Float32Array; width: number; height: number }>; close: () => void } | void;
  };
  faceDetector: {
    detect: (img: HTMLImageElement | HTMLCanvasElement) => {
      detections: Array<{
        boundingBox?: { originX: number; originY: number; width: number; height: number };
        keypoints?: Array<{ x: number; y: number }>;
      }>;
    };
  };
} | null> {
  if (mediapipeFailed) return null;
  if (cachedSegmenter && cachedFaceDetector) {
    return {
      segmenter: cachedSegmenter as never,
      faceDetector: cachedFaceDetector as never,
    };
  }

  try {
    const vision = await import('@mediapipe/tasks-vision');
    if (!cachedVisionResolver) {
      cachedVisionResolver = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
    }

    if (!cachedSegmenter) {
      cachedSegmenter = await vision.ImageSegmenter.createFromOptions(cachedVisionResolver as never, {
        baseOptions: {
          modelAssetPath: SEGMENTER_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    }

    if (!cachedFaceDetector) {
      cachedFaceDetector = await vision.FaceDetector.createFromOptions(cachedVisionResolver as never, {
        baseOptions: {
          modelAssetPath: FACE_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.45,
      });
    }

    return {
      segmenter: cachedSegmenter as never,
      faceDetector: cachedFaceDetector as never,
    };
  } catch {
    // Graceful fallback when offline, CSP-restricted, or WebGL unavailable
    mediapipeFailed = true;
    return null;
  }
}

function computeLightingBalance(
  imageData: ImageData,
  headTopY: number,
  chinY: number,
  centerX: number
): number {
  const { width, height, data } = imageData;
  const yStart = Math.max(0, Math.floor(headTopY * height));
  const yEnd = Math.min(height - 1, Math.floor(chinY * height));
  const cx = Math.floor(centerX * width);
  const halfW = Math.max(10, Math.floor(width * 0.14));

  let leftSum = 0;
  let leftCount = 0;
  let rightSum = 0;
  let rightCount = 0;

  for (let y = yStart; y <= yEnd; y += 2) {
    for (let x = Math.max(0, cx - halfW); x <= Math.min(width - 1, cx + halfW); x += 2) {
      const idx = (y * width + x) * 4;
      const luma = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      if (x < cx) {
        leftSum += luma;
        leftCount++;
      } else {
        rightSum += luma;
        rightCount++;
      }
    }
  }

  if (leftCount === 0 || rightCount === 0) return 90;
  const leftAvg = leftSum / leftCount;
  const rightAvg = rightSum / rightCount;
  const diff = Math.abs(leftAvg - rightAvg);
  return Math.max(40, Math.min(100, Math.round(100 - diff * 1.15)));
}

/**
 * Estimates facial focus / sharpness (0..100) via Laplacian energy over the face box
 * to catch motion blur or out-of-focus uploads.
 */
function computeFaceSharpness(
  imageData: ImageData,
  headTopY: number,
  chinY: number,
  centerX: number
): number {
  const { width, height, data } = imageData;
  const yStart = Math.max(1, Math.floor(headTopY * height));
  const yEnd = Math.min(height - 2, Math.floor(chinY * height));
  const cx = Math.floor(centerX * width);
  const halfW = Math.max(12, Math.floor(width * 0.14));
  const xStart = Math.max(1, cx - halfW);
  const xEnd = Math.min(width - 2, cx + halfW);

  let energySum = 0;
  let count = 0;

  const lumaAt = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  };

  for (let y = yStart; y <= yEnd; y += 2) {
    for (let x = xStart; x <= xEnd; x += 2) {
      const center = lumaAt(x, y);
      const lap = Math.abs(
        4 * center -
          lumaAt(x - 1, y) -
          lumaAt(x + 1, y) -
          lumaAt(x, y - 1) -
          lumaAt(x, y + 1)
      );
      energySum += lap;
      count++;
    }
  }

  if (count === 0) return 85;
  const meanLap = energySum / count;
  // Scale typical webcam/phone portrait Laplacian mean (~4..24) into 35..100
  return Math.max(35, Math.min(100, Math.round(35 + meanLap * 3.6)));
}

function computeHeadTiltDeg(
  leftEye: { x: number; y: number } | null,
  rightEye: { x: number; y: number } | null
): number {
  if (!leftEye || !rightEye) return 0;
  const [first, second] = leftEye.x <= rightEye.x ? [leftEye, rightEye] : [rightEye, leftEye];
  const dx = second.x - first.x;
  if (Math.abs(dx) < 0.01) return 0;
  const dy = second.y - first.y;
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return Math.max(-25, Math.min(25, Number(deg.toFixed(1))));
}

/**
 * Fallback foreground matting & skin-region face estimation
 * used automatically when MediaPipe CDN/WebGL cannot be reached.
 */
function fallbackSegmentAndDetect(sourceCanvas: HTMLCanvasElement): SegmentationOutput {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true })!;
  const imgData = ctx.getImageData(0, 0, w, h);
  const { data } = imgData;

  // Sample outer border pixels (top/left/right margins) to model background color
  const samples: Array<[number, number, number]> = [];
  const step = Math.max(2, Math.floor(Math.min(w, h) / 48));
  for (let x = 0; x < w; x += step) {
    for (const y of [4, 10, Math.floor(h * 0.12)]) {
      if (x < w * 0.22 || x > w * 0.78 || y < h * 0.1) {
        const i = (y * w + x) * 4;
        samples.push([data[i], data[i + 1], data[i + 2]]);
      }
    }
  }
  for (let y = 0; y < Math.floor(h * 0.72); y += step) {
    for (const x of [4, w - 5]) {
      const i = (y * w + x) * 4;
      samples.push([data[i], data[i + 1], data[i + 2]]);
    }
  }

  let bgR = 230;
  let bgG = 230;
  let bgB = 230;
  if (samples.length > 0) {
    let sr = 0;
    let sg = 0;
    let sb = 0;
    for (const [r, g, b] of samples) {
      sr += r;
      sg += g;
      sb += b;
    }
    bgR = sr / samples.length;
    bgG = sg / samples.length;
    bgB = sb / samples.length;
  }

  // Estimate background variance
  let varSum = 0;
  for (const [r, g, b] of samples) {
    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    varSum += Math.sqrt(dr * dr + dg * dg + db * db);
  }
  const avgDev = samples.length ? varSum / samples.length : 12;
  const baseThreshold = Math.max(24, Math.min(68, avgDev * 2.4 + 20));

  const mask = new Float32Array(w * h);
  let fgMinY = h;
  let fgMaxY = 0;
  let fgSumX = 0;
  let fgCount = 0;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Perceptual weighted Euclidean color distance to sampled backdrop
      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const dist = Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);

      // Center portrait prior: torso & head occupy center-bottom, corners are background
      const dx = (nx - 0.5) / 0.34;
      const dy = (ny - 0.56) / 0.46;
      const ellipseDist = Math.sqrt(dx * dx + dy * dy);
      const centerBonus = ellipseDist < 1.0 ? (1 - ellipseDist) * 14 : 0;

      const score = (dist + centerBonus - baseThreshold) / 28;
      const conf = Math.max(0, Math.min(1, 0.5 + score));
      mask[y * w + x] = conf;

      if (conf > 0.65 && ny > 0.08 && ny < 0.85 && nx > 0.2 && nx < 0.8) {
        if (y < fgMinY) fgMinY = y;
        if (y > fgMaxY) fgMaxY = y;
        fgSumX += nx;
        fgCount++;
      }
    }
  }

  // Smooth mask once (3x3 box pass) to reduce pixel chatter
  const smoothed = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      let cnt = 0;
      for (let ky = -1; ky <= 1; ky++) {
        const yy = y + ky;
        if (yy < 0 || yy >= h) continue;
        for (let kx = -1; kx <= 1; kx++) {
          const xx = x + kx;
          if (xx < 0 || xx >= w) continue;
          acc += mask[yy * w + xx];
          cnt++;
        }
      }
      smoothed[y * w + x] = acc / cnt;
    }
  }

  const headTopY = fgCount > 120 ? Math.max(0.06, fgMinY / h) : 0.16;
  const chinY = fgCount > 120 ? Math.min(0.78, headTopY + 0.48) : 0.68;
  const eyeY = headTopY + (chinY - headTopY) * 0.44;
  const centerX = fgCount > 120 ? Math.max(0.3, Math.min(0.7, fgSumX / fgCount)) : 0.5;

  return {
    width: w,
    height: h,
    confidenceMask: smoothed,
    engine: 'fallback',
    face: {
      detected: fgCount > 120,
      headTopY,
      chinY,
      leftEye: { x: centerX - 0.075, y: eyeY },
      rightEye: { x: centerX + 0.075, y: eyeY },
      centerX,
      lightingBalanceScore: computeLightingBalance(imgData, headTopY, chinY, centerX),
      sharpnessScore: computeFaceSharpness(imgData, headTopY, chinY, centerX),
      headTiltDeg: 0,
      engine: 'fallback',
    },
  };
}

export async function segmentAndDetectPortrait(
  sourceImage: HTMLImageElement | HTMLCanvasElement
): Promise<SegmentationOutput> {
  // Normalize to a working analysis canvas (max 512px) for fast, crisp segmentation
  const srcW = sourceImage instanceof HTMLImageElement ? sourceImage.naturalWidth : sourceImage.width;
  const srcH = sourceImage instanceof HTMLImageElement ? sourceImage.naturalHeight : sourceImage.height;
  const maxDim = 512;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const workW = Math.max(64, Math.round(srcW * scale));
  const workH = Math.max(64, Math.round(srcH * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = workW;
  workCanvas.height = workH;
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true })!;
  workCtx.drawImage(sourceImage, 0, 0, workW, workH);

  const models = await loadMediaPipeModels();
  if (!models) {
    return fallbackSegmentAndDetect(workCanvas);
  }

  try {
    let confidenceMask: Float32Array | null = null;
    let maskW = workW;
    let maskH = workH;

    const segResult = models.segmenter.segment(workCanvas);
    if (segResult && segResult.confidenceMasks && segResult.confidenceMasks.length > 0) {
      const firstMask = segResult.confidenceMasks[0];
      maskW = firstMask.width;
      maskH = firstMask.height;
      confidenceMask = new Float32Array(firstMask.getAsFloat32Array());
      segResult.close();
    }

    if (!confidenceMask) {
      return fallbackSegmentAndDetect(workCanvas);
    }

    const faceRes = models.faceDetector.detect(workCanvas);
    const det = faceRes.detections?.[0];
    const imgData = workCtx.getImageData(0, 0, workW, workH);

    let face: FaceDetectionResult;
    if (det?.boundingBox) {
      const bb = det.boundingBox;
      // BlazeFace bounding box covers forehead-to-chin; add ~22% above for hair crown
      const rawTop = bb.originY / workH;
      const boxH = bb.height / workH;
      const headTopY = Math.max(0.02, rawTop - boxH * 0.24);
      const chinY = Math.min(0.95, (bb.originY + bb.height) / workH + boxH * 0.03);
      const centerX = (bb.originX + bb.width * 0.5) / workW;

      const kp0 = det.keypoints?.[0];
      const kp1 = det.keypoints?.[1];
      const fallbackEyeY = headTopY + (chinY - headTopY) * 0.45;

      const leftEye = kp0 ? { x: kp0.x, y: kp0.y } : { x: centerX - 0.07, y: fallbackEyeY };
      const rightEye = kp1 ? { x: kp1.x, y: kp1.y } : { x: centerX + 0.07, y: fallbackEyeY };

      face = {
        detected: true,
        headTopY,
        chinY,
        leftEye,
        rightEye,
        centerX,
        lightingBalanceScore: computeLightingBalance(imgData, headTopY, chinY, centerX),
        sharpnessScore: computeFaceSharpness(imgData, headTopY, chinY, centerX),
        headTiltDeg: computeHeadTiltDeg(leftEye, rightEye),
        engine: 'mediapipe',
      };
    } else {
      const fallback = fallbackSegmentAndDetect(workCanvas);
      face = { ...fallback.face, engine: 'mediapipe' };
    }

    return {
      width: maskW,
      height: maskH,
      confidenceMask,
      face,
      engine: 'mediapipe',
    };
  } catch {
    return fallbackSegmentAndDetect(workCanvas);
  }
}

/**
 * Converts a raw confidence mask into a feathered alpha mask canvas
 * matching the user's sensitivity and feather settings.
 */
export function buildRefinedAlphaCanvas(
  seg: SegmentationOutput,
  sensitivity: number,
  featherPx: number
): HTMLCanvasElement {
  const { width, height, confidenceMask } = seg;
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = width;
  rawCanvas.height = height;
  const rawCtx = rawCanvas.getContext('2d')!;
  const imgData = rawCtx.createImageData(width, height);
  const out = imgData.data;

  const low = Math.max(0.05, sensitivity - 0.16);
  const high = Math.min(0.95, sensitivity + 0.16);
  const span = Math.max(0.05, high - low);

  for (let i = 0; i < confidenceMask.length; i++) {
    const c = confidenceMask[i];
    let alpha = (c - low) / span;
    if (alpha < 0) alpha = 0;
    else if (alpha > 1) alpha = 1;
    // Smoothstep curve for cleaner hair/shoulder edges without haloing
    alpha = alpha * alpha * (3 - 2 * alpha);

    const p = i * 4;
    out[p] = 255;
    out[p + 1] = 255;
    out[p + 2] = 255;
    out[p + 3] = Math.round(alpha * 255);
  }
  rawCtx.putImageData(imgData, 0, 0);

  if (featherPx <= 0.5) {
    return rawCanvas;
  }

  const feathered = document.createElement('canvas');
  feathered.width = width;
  feathered.height = height;
  const fCtx = feathered.getContext('2d')!;
  fCtx.filter = `blur(${featherPx.toFixed(1)}px)`;
  fCtx.drawImage(rawCanvas, 0, 0);
  fCtx.filter = 'none';
  return feathered;
}
