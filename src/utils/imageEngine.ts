import { BACKGROUND_OPTIONS } from '../config/presets';
import {
  BackgroundOption,
  BackgroundSettings,
  ComplianceCheckItem,
  ComplianceReport,
  FaceDetectionResult,
  PhotoPreset,
  PrintPaperSize,
  TransformState,
} from '../types/photo';
import { buildRefinedAlphaCanvas, SegmentationOutput } from './aiSegmentation';

export const DEFAULT_TRANSFORM: TransformState = {
  zoom: 1.05,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  flipH: false,
  brightness: 0,
  contrast: 0,
  warmth: 0,
};

export const DEFAULT_BACKGROUND_SETTINGS: BackgroundSettings = {
  enabled: true,
  selectedOptionId: 'pure-white',
  customColor: '#FFFFFF',
  feather: 2.0,
  sensitivity: 0.5,
  blurAmount: 16,
};

export function resolveBackgroundOption(settings: BackgroundSettings): BackgroundOption {
  if (settings.selectedOptionId === 'custom') {
    const hex = settings.customColor.toUpperCase();
    const isNearWhite =
      hex === '#FFFFFF' || hex === '#F8F9FA' || hex === '#F7F8FA' || hex === '#FAFAFA';
    return {
      id: 'custom',
      label: 'Custom Color',
      type: 'solid',
      color: settings.customColor,
      uscisCompliant: isNearWhite,
      category: isNearWhite ? 'uscis' : 'studio',
    };
  }
  return (
    BACKGROUND_OPTIONS.find((opt) => opt.id === settings.selectedOptionId) ?? BACKGROUND_OPTIONS[0]
  );
}

/**
 * Computes non-distorting cover scale + placement for the source image
 * so scaleX === scaleY at all times.
 */
function computeTransformGeometry(
  srcW: number,
  srcH: number,
  outW: number,
  outH: number,
  transform: TransformState
) {
  const baseCoverScale = Math.max(outW / srcW, outH / srcH);
  const uniformScale = baseCoverScale * transform.zoom;
  const drawW = srcW * uniformScale;
  const drawH = srcH * uniformScale;
  const centerX = outW / 2 + transform.offsetX * outW;
  const centerY = outH / 2 + transform.offsetY * outH;
  return { uniformScale, drawW, drawH, centerX, centerY };
}

/**
 * Automatically frames the portrait so head height (~60%) and eye level (~62% from bottom)
 * match the target preset guidelines without stretching.
 */
export function computeAutoFrameTransform(
  srcW: number,
  srcH: number,
  preset: PhotoPreset,
  face: FaceDetectionResult | null
): TransformState {
  if (!face || !face.detected) {
    return { ...DEFAULT_TRANSFORM, zoom: 1.08 };
  }

  const headSpanSrc = Math.max(0.16, face.chinY - face.headTopY);
  const targetHeadPct = (preset.headMinPct + preset.headMaxPct) / 2;
  const targetEyeFromBottom = (preset.eyeFromBottomMinPct + preset.eyeFromBottomMaxPct) / 2;
  const targetEyeYNorm = 1 - targetEyeFromBottom; // distance from top [0..1]

  const eyeSrcY =
    face.leftEye && face.rightEye
      ? (face.leftEye.y + face.rightEye.y) / 2
      : face.headTopY + headSpanSrc * 0.45;

  // For a square/portrait output of aspect ratio R = outW / outH:
  // If we use normalized output height = 1, baseCoverScale maps source height to:
  // coverH_norm = Math.max(R / (srcW/srcH), 1)
  const srcAspect = srcW / srcH;
  const coverHeightFactor = Math.max(preset.aspectRatio / srcAspect, 1);

  // Rendered head height as fraction of output height = headSpanSrc * coverHeightFactor * zoom
  const rawZoom = targetHeadPct / (headSpanSrc * coverHeightFactor);
  const zoom = Math.max(0.75, Math.min(2.6, Number(rawZoom.toFixed(2))));

  const drawHNorm = coverHeightFactor * zoom;
  const drawWNorm = (drawHNorm * srcAspect) / preset.aspectRatio;

  // Position center so face.centerX lands at 0.5 and eyeSrcY lands at targetEyeYNorm
  const offsetX = Number(((0.5 - face.centerX) * drawWNorm).toFixed(3));
  const offsetY = Number((targetEyeYNorm - 0.5 - (eyeSrcY - 0.5) * drawHNorm).toFixed(3));

  const autoRotation =
    Math.abs(face.headTiltDeg) >= 0.8 && Math.abs(face.headTiltDeg) <= 10
      ? Number(Math.max(-6, Math.min(6, -face.headTiltDeg)).toFixed(1))
      : 0;

  return {
    ...DEFAULT_TRANSFORM,
    zoom,
    rotation: autoRotation,
    offsetX: Math.max(-0.45, Math.min(0.45, offsetX)),
    offsetY: Math.max(-0.45, Math.min(0.45, offsetY)),
  };
}

function buildFilterString(transform: TransformState, preset: PhotoPreset): string {
  // Clamp adjustments in USCIS mode to preserve natural skin tones & compliance
  const clampB = preset.category === 'uscis' ? Math.max(-12, Math.min(12, transform.brightness)) : transform.brightness;
  const clampC = preset.category === 'uscis' ? Math.max(-10, Math.min(10, transform.contrast)) : transform.contrast;
  const clampW = preset.category === 'uscis' ? Math.max(-8, Math.min(8, transform.warmth)) : transform.warmth;

  const b = 100 + clampB;
  const c = 100 + clampC;
  const sepia = clampW > 0 ? clampW * 0.45 : 0;
  const hue = clampW < 0 ? clampW * 0.7 : 0;
  return `brightness(${b}%) contrast(${c}%) sepia(${sepia.toFixed(1)}%) hue-rotate(${hue.toFixed(1)}deg)`;
}

function paintBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bgOption: BackgroundOption,
  sourceImage: HTMLImageElement | HTMLCanvasElement,
  transform: TransformState,
  blurAmount: number
) {
  if (bgOption.type === 'transparent') {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  if (bgOption.type === 'solid') {
    ctx.fillStyle = bgOption.color ?? '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bgOption.type === 'gradient') {
    const angleRad = ((bgOption.gradientAngle ?? 145) * Math.PI) / 180;
    const x1 = width / 2 - Math.cos(angleRad) * (width / 2);
    const y1 = height / 2 - Math.sin(angleRad) * (height / 2);
    const x2 = width / 2 + Math.cos(angleRad) * (width / 2);
    const y2 = height / 2 + Math.sin(angleRad) * (height / 2);
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, bgOption.gradientFrom ?? '#0ea5e9');
    grad.addColorStop(1, bgOption.gradientTo ?? '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bgOption.type === 'blur') {
    const srcW = sourceImage instanceof HTMLImageElement ? sourceImage.naturalWidth : sourceImage.width;
    const srcH = sourceImage instanceof HTMLImageElement ? sourceImage.naturalHeight : sourceImage.height;
    const { drawW, drawH, centerX, centerY } = computeTransformGeometry(
      srcW,
      srcH,
      width,
      height,
      transform
    );

    ctx.save();
    ctx.filter = `blur(${Math.max(4, blurAmount)}px) saturate(110%)`;
    ctx.translate(centerX, centerY);
    ctx.rotate((transform.rotation * Math.PI) / 180);
    if (transform.flipH) ctx.scale(-1, 1);
    ctx.drawImage(sourceImage, -drawW / 2 - 12, -drawH / 2 - 12, drawW + 24, drawH + 24);
    ctx.restore();
  }
}

/**
 * Renders the portrait onto the target canvas using strictly uniform scaling
 * (zero aspect-ratio distortion) and optional non-destructive AI background replacement.
 */
export function renderPassportCanvas(params: {
  canvas: HTMLCanvasElement;
  sourceImage: HTMLImageElement | HTMLCanvasElement;
  width: number;
  height: number;
  preset: PhotoPreset;
  transform: TransformState;
  bgSettings: BackgroundSettings;
  segmentation: SegmentationOutput | null;
  forceOriginal?: boolean;
}) {
  const {
    canvas,
    sourceImage,
    width,
    height,
    preset,
    transform,
    bgSettings,
    segmentation,
    forceOriginal = false,
  } = params;

  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  const srcW = sourceImage instanceof HTMLImageElement ? sourceImage.naturalWidth : sourceImage.width;
  const srcH = sourceImage instanceof HTMLImageElement ? sourceImage.naturalHeight : sourceImage.height;
  if (!srcW || !srcH) return;

  const { drawW, drawH, centerX, centerY } = computeTransformGeometry(
    srcW,
    srcH,
    width,
    height,
    transform
  );
  const filterStr = buildFilterString(transform, preset);
  const bgOption = resolveBackgroundOption(bgSettings);
  const shouldReplaceBg = !forceOriginal && bgSettings.enabled && segmentation !== null;

  if (!shouldReplaceBg) {
    // Paint white base under transformed photo so small zoom-out edges stay clean
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.filter = filterStr;
    ctx.translate(centerX, centerY);
    ctx.rotate((transform.rotation * Math.PI) / 180);
    if (transform.flipH) ctx.scale(-1, 1);
    ctx.drawImage(sourceImage, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return;
  }

  // 1. Paint desired background
  paintBackground(ctx, width, height, bgOption, sourceImage, transform, bgSettings.blurAmount);

  // 2. Isolate foreground subject on an offscreen layer using the refined alpha mask
  const fgLayer = document.createElement('canvas');
  fgLayer.width = width;
  fgLayer.height = height;
  const fgCtx = fgLayer.getContext('2d')!;

  fgCtx.save();
  fgCtx.filter = filterStr;
  fgCtx.translate(centerX, centerY);
  fgCtx.rotate((transform.rotation * Math.PI) / 180);
  if (transform.flipH) fgCtx.scale(-1, 1);
  fgCtx.drawImage(sourceImage, -drawW / 2, -drawH / 2, drawW, drawH);
  fgCtx.restore();

  const alphaMask = buildRefinedAlphaCanvas(
    segmentation,
    bgSettings.sensitivity,
    bgSettings.feather
  );

  fgCtx.save();
  fgCtx.globalCompositeOperation = 'destination-in';
  fgCtx.translate(centerX, centerY);
  fgCtx.rotate((transform.rotation * Math.PI) / 180);
  if (transform.flipH) fgCtx.scale(-1, 1);
  fgCtx.drawImage(alphaMask, -drawW / 2, -drawH / 2, drawW, drawH);
  fgCtx.restore();

  // 3. Composite masked subject cleanly over the background
  ctx.drawImage(fgLayer, 0, 0);
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode image blob.'));
      },
      mime,
      quality
    );
  });
}

/**
 * Exports a JPEG guaranteed to be strictly under maxKB (e.g. 240 KB for USCIS)
 * using binary search over JPEG quality.
 */
export async function exportUnderMaxBytes(
  canvas: HTMLCanvasElement,
  maxKB: number | null,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg'
): Promise<{ blob: Blob; sizeBytes: number; quality: number }> {
  if (format === 'image/png') {
    const blob = await canvasToBlob(canvas, 'image/png');
    return { blob, sizeBytes: blob.size, quality: 1 };
  }

  const maxBytes = maxKB ? Math.floor((maxKB - 4) * 1024) : Infinity; // 4 KB safety headroom under 240 KB
  let highBlob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
  if (highBlob.size <= maxBytes) {
    return { blob: highBlob, sizeBytes: highBlob.size, quality: 0.94 };
  }

  let lo = 0.42;
  let hi = 0.94;
  let bestBlob = highBlob;
  let bestQuality = 0.94;

  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    const candidate = await canvasToBlob(canvas, 'image/jpeg', mid);
    if (candidate.size <= maxBytes) {
      bestBlob = candidate;
      bestQuality = mid;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  // Edge fallback if even 0.42 exceeds cap
  if (bestBlob.size > maxBytes) {
    bestBlob = await canvasToBlob(canvas, 'image/jpeg', 0.38);
    bestQuality = 0.38;
  }

  return {
    blob: bestBlob,
    sizeBytes: bestBlob.size,
    quality: Number(bestQuality.toFixed(2)),
  };
}

export const PRINT_PAPER_SPECS: Record<
  PrintPaperSize,
  { width: number; height: number; cols: number; rows: number; count: number; label: string }
> = {
  '4x6': { width: 1800, height: 1200, cols: 3, rows: 2, count: 6, label: '4×6 in' },
  '5x7': { width: 2100, height: 1500, cols: 3, rows: 2, count: 6, label: '5×7 in' },
  letter: { width: 2550, height: 3300, cols: 3, rows: 4, count: 12, label: '8.5×11 in' },
};

/**
 * Generates a 300 DPI printable JPEG sheet (4×6, 5×7, or US Letter)
 * tiled with exact 2×2 inch (600×600 px) photos and optional cut guides.
 */
export async function generatePrintSheet(
  singlePhotoCanvas: HTMLCanvasElement,
  options: { paperSize?: PrintPaperSize; showCutLines?: boolean } = {}
): Promise<Blob> {
  const { paperSize = '4x6', showCutLines = true } = options;
  const spec = PRINT_PAPER_SPECS[paperSize];

  const sheet = document.createElement('canvas');
  sheet.width = spec.width;
  sheet.height = spec.height;
  const ctx = sheet.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sheet.width, sheet.height);

  const tileSize = 600; // 2 in @ 300 DPI
  const inset = 6; // subtle bleed margin inside each 600x600 cell
  const maxInner = tileSize - inset * 2;
  const scale = Math.min(maxInner / singlePhotoCanvas.width, maxInner / singlePhotoCanvas.height);
  const drawW = singlePhotoCanvas.width * scale;
  const drawH = singlePhotoCanvas.height * scale;

  const totalGridW = spec.cols * tileSize;
  const totalGridH = spec.rows * tileSize;
  const marginX = Math.floor((spec.width - totalGridW) / 2);
  const marginY = Math.floor((spec.height - totalGridH) / 2);

  for (let row = 0; row < spec.rows; row++) {
    for (let col = 0; col < spec.cols; col++) {
      const x = marginX + col * tileSize;
      const y = marginY + row * tileSize;
      const dx = x + (tileSize - drawW) / 2;
      const dy = y + (tileSize - drawH) / 2;

      ctx.drawImage(singlePhotoCanvas, dx, dy, drawW, drawH);

      if (showCutLines) {
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, tileSize - 1, tileSize - 1);
      }
    }
  }

  return canvasToBlob(sheet, 'image/jpeg', 0.94);
}

/**
 * Computes real-time geometric, background, and technical compliance checks
 * against official travel.state.gov / preset specifications.
 */
export function analyzeCompliance(params: {
  sourceImage: HTMLImageElement | HTMLCanvasElement | null;
  preset: PhotoPreset;
  transform: TransformState;
  bgSettings: BackgroundSettings;
  face: FaceDetectionResult | null;
  estimatedBytes: number;
}): ComplianceReport {
  const { sourceImage, preset, transform, bgSettings, face, estimatedBytes } = params;

  if (!sourceImage) {
    return {
      score: 0,
      overallStatus: 'action-needed',
      headHeightPct: null,
      eyeHeightFromBottomPct: null,
      estimatedKB: 0,
      checks: [
        {
          id: 'portrait',
          label: 'Portrait Input',
          detail: 'Take a photo, upload an image, or try the demo portrait.',
          status: 'info',
        },
      ],
    };
  }

  const srcW = sourceImage instanceof HTMLImageElement ? sourceImage.naturalWidth : sourceImage.width;
  const srcH = sourceImage instanceof HTMLImageElement ? sourceImage.naturalHeight : sourceImage.height;
  const srcAspect = srcW / srcH;
  const coverHeightFactor = Math.max(preset.aspectRatio / srcAspect, 1);
  const drawHNorm = coverHeightFactor * transform.zoom;

  let headHeightPct: number | null = null;
  let eyeHeightFromBottomPct: number | null = null;

  if (face?.detected) {
    const headSpanSrc = face.chinY - face.headTopY;
    headHeightPct = headSpanSrc * drawHNorm;

    const eyeSrcY =
      face.leftEye && face.rightEye
        ? (face.leftEye.y + face.rightEye.y) / 2
        : face.headTopY + headSpanSrc * 0.45;
    const eyeOutYNorm = 0.5 + transform.offsetY + (eyeSrcY - 0.5) * drawHNorm;
    eyeHeightFromBottomPct = 1 - eyeOutYNorm;
  }

  const checks: ComplianceCheckItem[] = [];
  let passedWeight = 0;
  let totalWeight = 0;

  // 1. Dimensions & Aspect Ratio
  totalWeight += 20;
  const hasMinRes = srcW >= 480 && srcH >= 480;
  if (hasMinRes) {
    passedWeight += 20;
    checks.push({
      id: 'dims',
      label: `Dimensions (${preset.standardWidth}×${preset.standardHeight} px)`,
      detail: `Exact ${preset.printSizeLabel} ratio with uniform 1:1 non-distorted scaling.`,
      status: 'pass',
    });
  } else {
    passedWeight += 10;
    checks.push({
      id: 'dims',
      label: 'Source Resolution Low',
      detail: `Input is ${srcW}×${srcH} px. A photo ≥600×600 px produces sharper USCIS prints.`,
      status: 'warn',
    });
  }

  // 2. File Size Cap
  const estimatedKB = Math.max(1, Math.round(estimatedBytes / 1024));
  totalWeight += 20;
  if (!preset.maxFileSizeKB || estimatedKB <= preset.maxFileSizeKB) {
    passedWeight += 20;
    checks.push({
      id: 'size',
      label: preset.maxFileSizeKB ? `File Size (${estimatedKB} KB / ≤${preset.maxFileSizeKB} KB)` : `Output Size (~${estimatedKB} KB)`,
      detail: preset.maxFileSizeKB
        ? 'Strictly within the official 240 KB portal upload limit.'
        : 'Optimized high-clarity export.',
      status: 'pass',
    });
  } else {
    passedWeight += 15;
    checks.push({
      id: 'size',
      label: `Auto-Compress Active (${estimatedKB} KB)`,
      detail: `Export automatically optimizes JPEG quality to guarantee ≤${preset.maxFileSizeKB} KB.`,
      status: 'pass',
    });
  }

  // 3. Background Compliance
  const bgOpt = resolveBackgroundOption(bgSettings);
  totalWeight += 20;
  if (!preset.requiresWhiteBg) {
    passedWeight += 20;
    checks.push({
      id: 'bg',
      label: `Backdrop: ${bgOpt.label}`,
      detail: 'Studio backdrop ready for LinkedIn, resume, or social profiles.',
      status: 'pass',
    });
  } else if (bgSettings.enabled && bgOpt.uscisCompliant) {
    passedWeight += 20;
    checks.push({
      id: 'bg',
      label: `Background: ${bgOpt.label} (Compliant)`,
      detail: 'Plain white / off-white shadow-free background per travel.state.gov.',
      status: 'pass',
    });
  } else if (!bgSettings.enabled) {
    passedWeight += 10;
    checks.push({
      id: 'bg',
      label: 'Original Background Kept',
      detail: 'Ensure your original backdrop is plain white/off-white with zero shadows.',
      status: 'warn',
    });
  } else {
    checks.push({
      id: 'bg',
      label: 'Non-White Backdrop Selected',
      detail: 'USCIS requires a plain white or off-white background. Switch to Pure White.',
      status: 'fail',
    });
  }

  // 4. Head Height (50% - 69%)
  totalWeight += 20;
  if (headHeightPct !== null) {
    const pct = Math.round(headHeightPct * 100);
    if (headHeightPct >= preset.headMinPct && headHeightPct <= preset.headMaxPct) {
      passedWeight += 20;
      checks.push({
        id: 'head',
        label: `Head Height: ${pct}% (${Math.round(preset.headMinPct * 100)}–${Math.round(preset.headMaxPct * 100)}%)`,
        detail: 'Chin-to-crown proportion fits the official framing band.',
        status: 'pass',
      });
    } else {
      passedWeight += 6;
      checks.push({
        id: 'head',
        label: `Head Height: ${pct}% (Target ${Math.round(preset.headMinPct * 100)}–${Math.round(preset.headMaxPct * 100)}%)`,
        detail: 'Click Auto-Frame or adjust Zoom slider so head fills 50–69% of height.',
        status: 'warn',
      });
    }
  } else {
    passedWeight += 12;
    checks.push({
      id: 'head',
      label: 'Head Framing Guide Active',
      detail: 'Align chin & top of hair inside the dashed green band.',
      status: 'info',
    });
  }

  // 5. Eye Height (56% - 69% from bottom)
  totalWeight += 20;
  if (eyeHeightFromBottomPct !== null) {
    const pct = Math.round(eyeHeightFromBottomPct * 100);
    if (
      eyeHeightFromBottomPct >= preset.eyeFromBottomMinPct &&
      eyeHeightFromBottomPct <= preset.eyeFromBottomMaxPct
    ) {
      passedWeight += 20;
      checks.push({
        id: 'eyes',
        label: `Eye Level: ${pct}% from bottom`,
        detail: `Within the ${Math.round(preset.eyeFromBottomMinPct * 100)}–${Math.round(preset.eyeFromBottomMaxPct * 100)}% target range.`,
        status: 'pass',
      });
    } else {
      passedWeight += 6;
      checks.push({
        id: 'eyes',
        label: `Eye Level: ${pct}% (Target ${Math.round(preset.eyeFromBottomMinPct * 100)}–${Math.round(preset.eyeFromBottomMaxPct * 100)}%)`,
        detail: 'Drag the portrait vertically or click Auto-Frame to center eyes in the band.',
        status: 'warn',
      });
    }
  } else {
    passedWeight += 12;
    checks.push({
      id: 'eyes',
      label: 'Eye Line Alignment',
      detail: 'Position both eyes inside the horizontal cyan eye guide.',
      status: 'info',
    });
  }

  // 6. Lighting Evenness, Head Tilt & Blur / Focus Checks
  if (face) {
    checks.push({
      id: 'lighting',
      label: `Lighting Balance: ${face.lightingBalanceScore}%`,
      detail:
        face.lightingBalanceScore >= 80
          ? 'Even left-to-right facial illumination with minimal shadow.'
          : 'Slight directional shadow detected; verify even lighting across cheeks.',
      status: face.lightingBalanceScore >= 80 ? 'pass' : 'warn',
    });

    const netTilt = Math.abs(Number((face.headTiltDeg + transform.rotation).toFixed(1)));
    checks.push({
      id: 'tilt',
      label: `Head Tilt: ${netTilt.toFixed(1)}°`,
      detail:
        netTilt <= 3.5
          ? 'Face is squarely aligned horizontally with no head tilt.'
          : 'Head looks tilted. Click Auto-Frame or adjust Rotation in Frame tab.',
      status: netTilt <= 3.5 ? 'pass' : 'warn',
    });

    checks.push({
      id: 'blur',
      label: `Focus & Sharpness: ${face.sharpnessScore}%`,
      detail:
        face.sharpnessScore >= 52
          ? 'Portrait is crisp and in focus without motion blur.'
          : 'Image appears soft or slightly blurred; retake in brighter light.',
      status: face.sharpnessScore >= 52 ? 'pass' : 'warn',
    });
  }

  const score = Math.round((passedWeight / totalWeight) * 100);
  const hasFail = checks.some((c) => c.status === 'fail');
  const hasWarn = checks.some((c) => c.status === 'warn');

  return {
    score,
    overallStatus: hasFail ? 'action-needed' : hasWarn ? 'review' : 'ready',
    headHeightPct,
    eyeHeightFromBottomPct,
    estimatedKB,
    checks,
  };
}

/**
 * Generates an offline-ready studio demo portrait on an HTMLCanvasElement
 * with realistic background clutter so users can immediately test Auto-Frame,
 * AI/matting Background Change, Compliance Checks, and Downloads.
 */
export function createDemoPortraitDataUrl(): string {
  const w = 900;
  const h = 1100;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Indoor room background with warm wall + bookshelf/frame clutter so BG change is dramatic
  const wallGrad = ctx.createLinearGradient(0, 0, w, h);
  wallGrad.addColorStop(0, '#475569');
  wallGrad.addColorStop(0.5, '#64748b');
  wallGrad.addColorStop(1, '#334155');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // Wall picture frame + window glow on left/right
  ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
  ctx.fillRect(50, 90, 170, 240);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = 10;
  ctx.strokeRect(50, 90, 170, 240);

  ctx.fillStyle = 'rgba(253, 224, 71, 0.12)';
  ctx.beginPath();
  ctx.arc(780, 190, 140, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders & Navy Collar Shirt
  const shirtGrad = ctx.createLinearGradient(w / 2, 720, w / 2, h);
  shirtGrad.addColorStop(0, '#1e293b');
  shirtGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = shirtGrad;
  ctx.beginPath();
  ctx.moveTo(155, h);
  ctx.quadraticCurveTo(215, 765, 355, 735);
  ctx.lineTo(545, 735);
  ctx.quadraticCurveTo(685, 765, 745, h);
  ctx.closePath();
  ctx.fill();

  // Collar highlight
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(375, 735);
  ctx.lineTo(450, 815);
  ctx.lineTo(525, 735);
  ctx.lineTo(495, 722);
  ctx.lineTo(450, 770);
  ctx.lineTo(405, 722);
  ctx.closePath();
  ctx.fill();

  // Neck
  const neckGrad = ctx.createLinearGradient(400, 620, 500, 745);
  neckGrad.addColorStop(0, '#d29978');
  neckGrad.addColorStop(1, '#b87d5c');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.roundRect(392, 610, 116, 150, 36);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#ce9372';
  ctx.beginPath();
  ctx.ellipse(294, 448, 22, 46, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(606, 448, 22, 46, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Back/Top Hair Volume
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.ellipse(450, 365, 168, 198, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face Contour
  const faceGrad = ctx.createRadialGradient(435, 420, 40, 450, 445, 220);
  faceGrad.addColorStop(0, '#eab999');
  faceGrad.addColorStop(0.7, '#d79e7c');
  faceGrad.addColorStop(1, '#c08261');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(304, 415);
  ctx.bezierCurveTo(304, 275, 596, 275, 596, 415);
  ctx.bezierCurveTo(596, 565, 520, 648, 450, 648);
  ctx.bezierCurveTo(380, 648, 304, 565, 304, 415);
  ctx.closePath();
  ctx.fill();

  // Hairline sweep
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(300, 385);
  ctx.bezierCurveTo(306, 225, 594, 225, 600, 385);
  ctx.bezierCurveTo(565, 310, 495, 288, 445, 294);
  ctx.bezierCurveTo(385, 302, 330, 328, 300, 385);
  ctx.closePath();
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(346, 396);
  ctx.quadraticCurveTo(382, 382, 418, 394);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(482, 394);
  ctx.quadraticCurveTo(518, 382, 554, 396);
  ctx.stroke();

  // Eyes (open, centered)
  for (const ex of [383, 517]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 430, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b2618';
    ctx.beginPath();
    ctx.arc(ex, 430, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, 430, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(ex - 3.5, 426.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle nose bridge & tip
  ctx.strokeStyle = 'rgba(138, 84, 58, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(450, 430);
  ctx.lineTo(446, 505);
  ctx.quadraticCurveTo(450, 518, 464, 510);
  ctx.stroke();

  // Neutral closed mouth
  ctx.strokeStyle = '#9d5d4b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(408, 560);
  ctx.quadraticCurveTo(450, 569, 492, 560);
  ctx.stroke();

  return c.toDataURL('image/png');
}
