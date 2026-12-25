import { planCrop, type Crop, type HeadBox } from './crop';
import type { DocSpec } from './specs';

export interface FaceReading extends HeadBox {
  /** Degrees. Positive pitch looks up. */
  roll: number;
  yaw: number;
  pitch: number;
  /** 0 open to 1 shut, the more closed eye. */
  blink: number;
  mouthOpen: number;
  /** 0 relaxed to 1 broad smile. */
  smile: number;
  /** Brightness difference between the cheeks, -1..1. Positive: brighter on the subject's left. */
  sideLight: number;
  /** Share of blown-out pixels on the face. */
  glare: number;
}
export interface WallReading { luma: number; tint: number; spread: number }
export interface Reading {
  w: number;
  h: number;
  faces: number;
  face: FaceReading | null;
  wall: WallReading | null;
}

export const CHECKS = ['light', 'wall', 'distance', 'level', 'eyes'] as const;
export type CheckId = (typeof CHECKS)[number];
export type Tip =
  | 'noFace' | 'manyFaces'
  | 'dark' | 'lightLeft' | 'lightRight' | 'glare'
  | 'wallColor' | 'wallShadow'
  | 'closer' | 'back' | 'center' | 'raise' | 'lower'
  | 'straight' | 'chinUp' | 'chinDown' | 'turn'
  | 'eyes' | 'mouth';

export interface Verdict {
  pass: Record<CheckId, boolean>;
  /** The one thing to fix next, or null when the photo can be taken. */
  tip: Tip | null;
  tips: Partial<Record<CheckId, Tip>>;
  crop: Crop | null;
}

export interface EvalOptions {
  baby?: boolean;
  /** Live view only: where the on-screen oval sits, in source px. The head has to match its lines. */
  guide?: { cx: number; top: number; height: number };
  /** The background will be replaced, so what's behind the person doesn't matter. */
  skipWall?: boolean;
}

/** Where the head belongs inside the on-screen oval, as fractions of its height from the top. */
export const GUIDE = { crown: 0.1, eyes: 0.49, chin: 0.88, eyeSlack: 0.12 };

function offGuide(f: HeadBox, g: { cx: number; top: number; height: number }): Tip | undefined {
  const size = (f.chin - f.crown) / g.height;
  const eyes = (f.eyeY - g.top) / g.height - GUIDE.eyes;
  if (size < 0.62) return 'closer';
  if (size > 0.95) return 'back';
  if (Math.abs(f.cx - g.cx) / g.height > 0.13) return 'center';
  if (eyes < -GUIDE.eyeSlack) return 'raise';
  if (eyes > GUIDE.eyeSlack) return 'lower';
  return undefined;
}

const LIMITS = {
  adult: { roll: 5, yaw: 12, pitch: 15, blink: 0.45, side: 0.24, mouth: 0.3, smile: 0.6 },
  // Babies can't hold a pose, and partly open eyes are accepted for them.
  baby: { roll: 12, yaw: 22, pitch: 25, blink: 0.8, side: 0.32, mouth: 1.1, smile: 1.1 },
};

/**
 * Turns one reading into pass/fail checks and a single next step.
 * Darkness is judged from the wall, never from the face, so skin tone can't fail a photo.
 */
export function evaluate(r: Reading, spec: DocSpec, opts: EvalOptions = {}): Verdict {
  const none = { light: false, wall: false, distance: false, level: false, eyes: false };
  if (!r.face) return { pass: none, tip: 'noFace', tips: {}, crop: null };
  if (r.faces > 1) return { pass: none, tip: 'manyFaces', tips: {}, crop: null };

  const f = r.face;
  const lim = opts.baby ? LIMITS.baby : LIMITS.adult;
  const tips: Partial<Record<CheckId, Tip>> = {};
  const wall = spec.official && !opts.skipWall ? r.wall : null;

  if (wall && wall.luma < 95) tips.light = 'dark';
  else if (f.glare > 0.12) tips.light = 'glare';
  else if (Math.abs(f.sideLight) > lim.side) tips.light = f.sideLight > 0 ? 'lightLeft' : 'lightRight';

  if (wall) {
    if (wall.tint > 42 || wall.luma < 125 || wall.spread > 38) tips.wall = 'wallColor';
    else if (wall.spread > 20) tips.wall = 'wallShadow';
  }

  const plan = planCrop(r.w, r.h, f, spec);
  if (plan.problem) tips.distance = plan.problem;
  else if (opts.guide) tips.distance = offGuide(f, opts.guide);
  if (!tips.distance) delete tips.distance;

  if (Math.abs(f.roll) > lim.roll) tips.level = 'straight';
  else if (Math.abs(f.yaw) > lim.yaw) tips.level = 'turn';
  else if (Math.abs(f.pitch) > lim.pitch) tips.level = f.pitch < 0 ? 'chinUp' : 'chinDown';

  if (f.blink > lim.blink) tips.eyes = 'eyes';
  else if (f.mouthOpen > lim.mouth || f.smile > lim.smile) tips.eyes = 'mouth';

  const pass = Object.fromEntries(CHECKS.map((c) => [c, !tips[c]])) as Record<CheckId, boolean>;
  const first = CHECKS.find((c) => tips[c]);
  return { pass, tip: first ? tips[first]! : null, tips, crop: plan.crop };
}
