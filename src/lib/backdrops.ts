/** Backgrounds people can choose. `plain` ones meet the white or off-white rule for official photos. */
export type BackdropId =
  | 'none' | 'white' | 'offwhite' | 'pearl' | 'slate' | 'navy'
  | 'ocean' | 'midnight' | 'sand' | 'blur' | 'custom' | 'clear';

export const BACKDROPS: { id: BackdropId; colors: string[]; plain?: boolean }[] = [
  { id: 'none', colors: [] },
  { id: 'white', colors: ['#ffffff'], plain: true },
  { id: 'offwhite', colors: ['#f7f8fa'], plain: true },
  { id: 'pearl', colors: ['#eef2f6'] },
  { id: 'slate', colors: ['#334155'] },
  { id: 'navy', colors: ['#0f172a'] },
  { id: 'ocean', colors: ['#0ea5e9', '#1e1b4b'] },
  { id: 'midnight', colors: ['#312e81', '#0f172a'] },
  { id: 'sand', colors: ['#f3e7d9', '#cbd5e1'] },
  { id: 'blur', colors: [] },
  { id: 'custom', colors: [] },
  { id: 'clear', colors: [] },
];

export interface BackdropChoice {
  id: BackdropId;
  /** Used by `custom`. */
  color: string;
  /** 0 crisp to 10 soft. */
  feather: number;
  /** 0.25 keeps more of the photo, 0.85 cuts closer. */
  cut: number;
  /** Used by `blur`: 1 light to 10 strong. */
  blur: number;
}
export const startBackdrop = (id: BackdropId): BackdropChoice => ({ id, color: '#dbeafe', feather: 3, cut: 0.6, blur: 5 });

export const backdropColors = (b: BackdropChoice) =>
  b.id === 'custom' ? [b.color] : BACKDROPS.find((x) => x.id === b.id)!.colors;

/** True when the background is white or close to it, as official photos need. */
export function isPlainWhite(b: BackdropChoice) {
  if (b.id !== 'custom') return Boolean(BACKDROPS.find((x) => x.id === b.id)?.plain);
  const [r, g, bl] = [1, 3, 5].map((i) => parseInt(b.color.slice(i, i + 2), 16));
  return Math.min(r, g, bl) >= 240 && Math.max(r, g, bl) - Math.min(r, g, bl) <= 10;
}
