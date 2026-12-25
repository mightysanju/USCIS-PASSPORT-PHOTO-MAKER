/** Output rules for every kind of photo. Percentages are fractions of photo height. */
export type DocId =
  | 'passport-online' | 'passport-mail' | 'ds160' | 'dv' | 'uscis'
  | 'india' | 'uk' | 'canada'
  | 'linkedin' | 'resume' | 'social';

export interface DocSpec {
  id: DocId;
  /** Official photos need a white or off-white background. */
  official: boolean;
  /** width / height */
  aspect: number;
  /** Output width in px. A range means "keep the native size, within these limits". */
  width: number | [min: number, max: number];
  minKB?: number;
  maxKB?: number;
  /** Printed width and height in mm, for documents that are also printed. */
  printMm?: [number, number];
  head: [number, number];
  /** Eye line, measured up from the bottom edge. */
  eyes: [number, number];
  /** Where the finished file goes. */
  site?: string;
}

const US = { official: true, aspect: 1, head: [0.5, 0.69], eyes: [0.56, 0.69], printMm: [50.8, 50.8] } as const;

const list: DocSpec[] = [
  { ...US, head: [0.5, 0.69], eyes: [0.56, 0.69], printMm: [50.8, 50.8], id: 'passport-online', width: [600, 1200], minKB: 54, maxKB: 10_000, site: 'travel.state.gov' },
  { ...US, head: [0.5, 0.69], eyes: [0.56, 0.69], printMm: [50.8, 50.8], id: 'passport-mail', width: 600, site: 'travel.state.gov' },
  { ...US, head: [0.5, 0.69], eyes: [0.56, 0.69], printMm: [50.8, 50.8], id: 'ds160', width: 600, maxKB: 240, site: 'ceac.state.gov' },
  { ...US, head: [0.5, 0.69], eyes: [0.56, 0.69], printMm: [50.8, 50.8], id: 'dv', width: 600, maxKB: 240, site: 'dvprogram.state.gov' },
  { ...US, head: [0.5, 0.69], eyes: [0.56, 0.69], printMm: [50.8, 50.8], id: 'uscis', width: 600, maxKB: 240 },
  { id: 'india', official: true, aspect: 1, width: 600, maxKB: 300, printMm: [50.8, 50.8], head: [0.5, 0.69], eyes: [0.55, 0.69] },
  { id: 'uk', official: true, aspect: 35 / 45, width: 826, maxKB: 500, printMm: [35, 45], head: [0.64, 0.78], eyes: [0.5, 0.7] },
  { id: 'canada', official: true, aspect: 50 / 70, width: 1181, maxKB: 4000, printMm: [50, 70], head: [0.44, 0.52], eyes: [0.5, 0.7] },
  { id: 'linkedin', official: false, aspect: 1, width: 800, head: [0.42, 0.65], eyes: [0.5, 0.72] },
  { id: 'resume', official: false, aspect: 4 / 5, width: 800, head: [0.36, 0.58], eyes: [0.5, 0.74] },
  { id: 'social', official: false, aspect: 1, width: 1080, head: [0.42, 0.68], eyes: [0.5, 0.72] },
];

export const SPECS = Object.fromEntries(list.map((s) => [s.id, s])) as Record<DocId, DocSpec>;
export const isDocId = (v: string | null): v is DocId => v !== null && v in SPECS;
