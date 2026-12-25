import type { Crop } from './crop';
import type { DocSpec } from './specs';
import type { Mask } from './vision';

const canvasOf = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
};
const toBlob = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('Could not encode the photo'))), type, q));

/** Opens a chosen file upright. iPhone HEIC files are converted here when the browser can't read them. */
export async function openPhoto(file: File): Promise<HTMLCanvasElement> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (e) {
    const { heicTo, isHeic } = await import('heic-to/csp');
    if (!(await isHeic(file))) throw e;
    bmp = await heicTo({ blob: file, type: 'bitmap' });
  }
  const k = Math.min(1, 3200 / Math.max(bmp.width, bmp.height));
  const c = canvasOf(bmp.width * k, bmp.height * k);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

export function outputSize(crop: Crop, spec: DocSpec): [number, number] {
  const w = Array.isArray(spec.width) ? Math.max(spec.width[0], Math.min(spec.width[1], Math.round(crop.w))) : spec.width;
  return [w, Math.round(w / spec.aspect)];
}

/** Background for profile photos only. Official photos always pass null. */
export type Backdrop = string | 'transparent' | null;

export function renderPhoto(
  src: HTMLCanvasElement, crop: Crop, size: [number, number], backdrop: Backdrop = null, mask: Mask | null = null,
): HTMLCanvasElement {
  const [w, h] = size;
  const out = canvasOf(w, h);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  const place = (c: CanvasRenderingContext2D, im: HTMLCanvasElement) => {
    const kx = im.width / src.width;
    const ky = im.height / src.height;
    c.drawImage(im, crop.x * kx, crop.y * ky, crop.w * kx, crop.h * ky, 0, 0, w, h);
  };
  place(ctx, src);
  if (!backdrop || !mask) return out;

  const m = canvasOf(mask.w, mask.h);
  const mctx = m.getContext('2d')!;
  const px = mctx.createImageData(mask.w, mask.h);
  for (let i = 0; i < mask.data.length; i++) {
    const t = Math.max(0, Math.min(1, (mask.data[i] - 0.5) / 0.45));
    px.data[i * 4 + 3] = 255 * t * t * (3 - 2 * t);
  }
  mctx.putImageData(px, 0, 0);
  // Shrinking and enlarging the mask softens its stair-step edge.
  const k = Math.min(1, 256 / Math.max(m.width, m.height));
  const soft = canvasOf(m.width * k, m.height * k);
  const sctx = soft.getContext('2d')!;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(m, 0, 0, soft.width, soft.height);
  ctx.globalCompositeOperation = 'destination-in';
  place(ctx, soft);
  if (backdrop !== 'transparent') {
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, w, h);
  }
  return out;
}

/** Marks a JPEG as 300 dpi so it prints at its true size. */
export function setDpi(bytes: Uint8Array<ArrayBuffer>, dpi: number) {
  const jfif = bytes[2] === 0xff && bytes[3] === 0xe0 && bytes[6] === 0x4a && bytes[7] === 0x46;
  if (jfif) {
    bytes[13] = 1;
    bytes[14] = bytes[16] = dpi >> 8;
    bytes[15] = bytes[17] = dpi & 255;
  }
  return bytes;
}
const jpeg = async (c: HTMLCanvasElement, q: number) =>
  new Blob([setDpi(new Uint8Array(await (await toBlob(c, 'image/jpeg', q)).arrayBuffer()), 300)], { type: 'image/jpeg' });

/** Encodes at the best quality that fits the document's size limits. */
export async function encode(c: HTMLCanvasElement, spec: DocSpec, png = false): Promise<Blob> {
  if (png) return toBlob(c, 'image/png');
  const max = (spec.maxKB ?? Infinity) * 1000;
  const min = (spec.minKB ?? 0) * 1024;
  let best = await jpeg(c, 0.95);
  if (best.size < min) best = await jpeg(c, 1);
  if (best.size <= max) return best;
  let lo = 0.3;
  let hi = 0.95;
  best = await jpeg(c, lo);
  for (let i = 0; i < 7; i++) {
    const q = (lo + hi) / 2;
    const b = await jpeg(c, q);
    if (b.size <= max) {
      best = b;
      lo = q;
    } else hi = q;
  }
  return best;
}

export type PaperId = '4x6' | '4x6-2' | '5x7' | 'letter';
const PAPER: Record<PaperId, { in: [number, number]; max: number }> = {
  '4x6': { in: [6, 4], max: 99 },
  '4x6-2': { in: [6, 4], max: 2 },
  '5x7': { in: [7, 5], max: 99 },
  letter: { in: [8.5, 11], max: 12 },
};
export const PAPERS = Object.keys(PAPER) as PaperId[];

export function sheetLayout(paper: PaperId, mm: [number, number]) {
  const p = PAPER[paper];
  const [W, H] = p.in.map((v) => Math.round(v * 300));
  const [w, h] = mm.map((v) => Math.round((v / 25.4) * 300));
  let cols = Math.floor(W / w);
  let rows = Math.floor(H / h);
  if (paper === 'letter') cols = Math.min(cols, 3);
  if (paper === '4x6-2') [cols, rows] = [2, 1];
  rows = Math.min(rows, Math.ceil(p.max / cols));
  // Spread photos out when there's room, so there's space to cut.
  const gx = Math.min(60, Math.floor((W - cols * w) / (cols + 1)));
  const gy = Math.min(60, Math.floor((H - rows * h) / (rows + 1)));
  const x0 = Math.round((W - cols * w - (cols - 1) * gx) / 2);
  const y0 = Math.round((H - rows * h - (rows - 1) * gy) / 2);
  const cells: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([x0 + c * (w + gx), y0 + r * (h + gy)]);
  return { W, H, w, h, cells };
}

export async function printSheet(photo: HTMLCanvasElement, paper: PaperId, mm: [number, number]): Promise<Blob> {
  const { W, H, w, h, cells } = sheetLayout(paper, mm);
  const c = canvasOf(W, H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#b8b8b8';
  for (const [x, y] of cells) {
    ctx.drawImage(photo, x, y, w, h);
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  return jpeg(c, 0.95);
}

/** On iPhone the share sheet is what saves to Photos. Elsewhere this is a normal download. */
export async function saveFile(blob: Blob, name: string): Promise<boolean> {
  const file = new File([blob], name, { type: blob.type });
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}
