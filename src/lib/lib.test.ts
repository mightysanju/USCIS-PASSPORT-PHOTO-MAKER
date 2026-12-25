import { describe, expect, it } from 'vitest';
import { adjustCrop, cropRatios, planCrop } from './crop';
import { BACKDROPS, isPlainWhite, startBackdrop } from './backdrops';
import { evaluate, type FaceReading, type Reading } from './checks';
import { matte } from './matte';
import { setDpi, sheetLayout } from './output';
import { SPECS } from './specs';

const head = (crown: number, size: number, cx: number) => ({ cx, crown, chin: crown + size, eyeY: crown + size * 0.5 });

describe('planCrop', () => {
  it('meets head and eye rules for every document', () => {
    for (const spec of Object.values(SPECS)) {
      const h = head(400, 560, 640);
      const { crop, problem } = planCrop(1280, 1800, h, spec);
      expect(problem, spec.id).toBeNull();
      const r = cropRatios(crop, h);
      expect(r.head).toBeGreaterThanOrEqual(spec.head[0]);
      expect(r.head).toBeLessThanOrEqual(spec.head[1]);
      expect(r.eyes).toBeGreaterThanOrEqual(spec.eyes[0]);
      expect(r.eyes).toBeLessThanOrEqual(spec.eyes[1]);
      expect(crop.x).toBeGreaterThanOrEqual(0);
      expect(crop.y + crop.h).toBeLessThanOrEqual(1800);
      expect(crop.w / crop.h).toBeCloseTo(spec.aspect);
    }
  });
  it('explains what to fix', () => {
    const s = SPECS.ds160;
    expect(planCrop(1280, 720, head(200, 150, 640), s).problem).toBe('closer');
    expect(planCrop(1280, 720, head(40, 620, 640), s).problem).toBe('back');
    expect(planCrop(1280, 720, head(150, 380, 90), s).problem).toBe('center');
    expect(planCrop(1280, 720, head(2, 380, 640), s).problem).toBe('raise');
    expect(planCrop(1280, 720, head(330, 380, 640), s).problem).toBe('lower');
  });
  it('keeps manual changes inside the photo', () => {
    const c = adjustCrop({ x: 10, y: 10, w: 500, h: 500 }, 800, 800, 0.2, -900, 900);
    expect(c).toEqual({ x: 0, y: 0, w: 800, h: 800 });
  });
});

const good: FaceReading = {
  ...head(140, 400, 640), roll: 0, yaw: 0, pitch: 0, blink: 0.1, mouthOpen: 0, smile: 0, sideLight: 0, glare: 0,
};
const reading = (f: Partial<FaceReading> = {}, wall = { luma: 200, tint: 8, spread: 6 }): Reading => ({
  w: 1280, h: 720, faces: 1, face: { ...good, ...f }, wall,
});

describe('evaluate', () => {
  const s = SPECS['passport-online'];
  it('passes a good frame', () => expect(evaluate(reading(), s).tip).toBeNull());
  it('coaches the light by side', () => {
    expect(evaluate(reading({ sideLight: 0.4 }), s).tip).toBe('lightLeft');
    expect(evaluate(reading({ sideLight: -0.4 }), s).tip).toBe('lightRight');
    expect(evaluate(reading({}, { luma: 60, tint: 5, spread: 5 }), s).tip).toBe('dark');
  });
  it('catches shadows and colored walls, but only for official photos', () => {
    expect(evaluate(reading({}, { luma: 190, tint: 8, spread: 26 }), s).tip).toBe('wallShadow');
    expect(evaluate(reading({}, { luma: 150, tint: 80, spread: 5 }), s).tip).toBe('wallColor');
    expect(evaluate(reading({}, { luma: 60, tint: 80, spread: 50 }), SPECS.linkedin).tip).toBeNull();
  });
  it('ignores the wall once a new background is chosen', () => {
    const r = reading({}, { luma: 60, tint: 80, spread: 50 });
    expect(evaluate(r, s).tip).not.toBeNull();
    expect(evaluate(r, s, { skipWall: true }).tip).toBeNull();
  });
  it('accepts only white and off-white for official photos', () => {
    expect(BACKDROPS.filter((b) => isPlainWhite(startBackdrop(b.id))).map((b) => b.id)).toEqual(['white', 'offwhite']);
    expect(isPlainWhite({ ...startBackdrop('custom'), color: '#fafafa' })).toBe(true);
    expect(isPlainWhite({ ...startBackdrop('custom'), color: '#ffe0e0' })).toBe(false);
  });
  it('asks for a neutral face', () => {
    expect(evaluate(reading({ smile: 0.9 }), s).tip).toBe('mouth');
    expect(evaluate(reading({ smile: 0.3 }), s).tip).toBeNull();
  });
  it('is gentler with babies', () => {
    const f = { blink: 0.6, roll: 9, yaw: 18, mouthOpen: 0.6, smile: 0.9 };
    expect(evaluate(reading(f), s).tip).not.toBeNull();
    expect(evaluate(reading(f), s, { baby: true }).tip).toBeNull();
  });
  it('makes the live view match the lines on screen', () => {
    const guide = { cx: 640, top: 85, height: 510 };
    const at = (f: Partial<FaceReading>) => evaluate(reading(f), s, { guide }).tip;
    expect(at({})).toBeNull();
    expect(at({ ...head(200, 300, 640) })).toBe('closer');
    expect(at({ ...head(140, 400, 730) })).toBe('center');
    expect(at({ ...head(45, 400, 640) })).toBe('raise');
  });
  it('needs exactly one face', () => {
    expect(evaluate({ ...reading(), face: null, faces: 0 }, s).tip).toBe('noFace');
    expect(evaluate({ ...reading(), faces: 2 }, s).tip).toBe('manyFaces');
  });
});

describe('printing', () => {
  it('prints 2x2 photos at exactly 2 inches', () => {
    for (const [p, n] of [['4x6', 6], ['4x6-2', 2], ['5x7', 6], ['letter', 12]] as const) {
      const l = sheetLayout(p, [50.8, 50.8]);
      expect([l.w, l.h, l.cells.length], p).toEqual([600, 600, n]);
      for (const [x, y] of l.cells) expect(x >= 0 && y >= 0 && x + l.w <= l.W && y + l.h <= l.H).toBe(true);
    }
  });
  it('keeps UK and Canada sizes true', () => {
    expect(sheetLayout('4x6', [35, 45])).toMatchObject({ w: 413, h: 531 });
    expect(sheetLayout('4x6', [50, 70])).toMatchObject({ w: 591, h: 827 });
  });
  it('tags JPEGs as 300 dpi', () => {
    const b = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
    expect([...setDpi(b, 300).slice(13, 18)]).toEqual([1, 1, 44, 1, 44]);
  });
});

describe('matte', () => {
  // A brown figure on a red wall, with a mask that wrongly includes 3 px of wall.
  const w = 200, h = 200;
  const paint = () => {
    const px = new Uint8ClampedArray(w * h * 4);
    const data = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      px.set(x >= 60 && x < 140 ? [60, 35, 28, 255] : [181, 72, 60, 255], i * 4);
      data[i] = x >= 57 && x < 143 ? 1 : 0;
    }
    return { px, mask: { data, w, h } };
  };
  it('fills a missed patch of hair', () => {
    const { px, mask } = paint();
    for (let y = 90; y < 110; y++) for (let x = 90; x < 110; x++) mask.data[y * w + x] = 0;
    matte(px, w, h, mask, 0.6, 3);
    expect(px[(100 * w + 100) * 4 + 3]).toBe(255);
  });
  it('removes leftover wall and keeps the person untouched', () => {
    const { px, mask } = paint();
    matte(px, w, h, mask, 0.6, 3);
    const at = (x: number) => [...px.slice((100 * w + x) * 4, (100 * w + x) * 4 + 4)];
    expect(at(57)[3]).toBeLessThan(20);
    expect(at(20)[3]).toBe(0);
    expect(at(100)).toEqual([60, 35, 28, 255]);
    expect(at(64)[3]).toBeGreaterThan(200);
  });
});
