export type PresetCategory = 'uscis' | 'global-id' | 'profile';

export type PresetId =
  | 'uscis'
  | 'uk-eu'
  | 'india'
  | 'canada'
  | 'profile-linkedin'
  | 'profile-resume'
  | 'profile-social';

export interface PhotoPreset {
  id: PresetId;
  category: PresetCategory;
  name: string;
  shortLabel: string;
  badge: string;
  description: string;
  printSizeLabel: string;
  aspectRatio: number; // width / height
  standardWidth: number;
  standardHeight: number;
  hdWidth: number;
  hdHeight: number;
  maxFileSizeKB: number | null; // 240 for USCIS
  headMinPct: number; // e.g. 0.50
  headMaxPct: number; // e.g. 0.69
  eyeFromBottomMinPct: number; // e.g. 0.56
  eyeFromBottomMaxPct: number; // e.g. 0.69
  requiresWhiteBg: boolean;
  supportsCircularPreview: boolean;
  supportsTransparentExport: boolean;
  officialReference?: string;
}

export type BackgroundType = 'original' | 'solid' | 'gradient' | 'blur' | 'transparent';

export interface BackgroundOption {
  id: string;
  label: string;
  type: BackgroundType;
  color?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
  uscisCompliant: boolean;
  category: 'uscis' | 'studio';
}

export interface TransformState {
  zoom: number; // 1.0 = cover fit; strictly uniform X/Y scale (zero distortion)
  offsetX: number; // normalized [-1, 1] relative to canvas width
  offsetY: number; // normalized [-1, 1] relative to canvas height
  rotation: number; // degrees [-10, 10]
  flipH: boolean;
  brightness: number; // -20 to +20
  contrast: number; // -20 to +20
  warmth: number; // -15 to +15
}

export interface BackgroundSettings {
  enabled: boolean;
  selectedOptionId: string;
  customColor: string;
  feather: number; // 0 to 12 px
  sensitivity: number; // 0.25 to 0.85 threshold
  blurAmount: number; // 6 to 28 px for bokeh mode
}

export type PrintPaperSize = '4x6' | '5x7' | 'letter';

export interface FaceDetectionResult {
  detected: boolean;
  // Normalized [0..1] coordinates in source image space
  headTopY: number;
  chinY: number;
  leftEye: { x: number; y: number } | null;
  rightEye: { x: number; y: number } | null;
  centerX: number;
  lightingBalanceScore: number; // 0..100 (left vs right face illumination uniformity)
  sharpnessScore: number; // 0..100 (Laplacian edge sharpness over face region)
  headTiltDeg: number; // degrees [-25..25] from eye line
  engine: 'mediapipe' | 'fallback';
}

export interface ComplianceCheckItem {
  id: string;
  label: string;
  detail: string;
  status: 'pass' | 'warn' | 'fail' | 'info';
}

export interface ComplianceReport {
  score: number; // 0..100
  overallStatus: 'ready' | 'review' | 'action-needed';
  headHeightPct: number | null;
  eyeHeightFromBottomPct: number | null;
  estimatedKB: number;
  checks: ComplianceCheckItem[];
}

export interface ManualChecklistState {
  noGlasses: boolean;
  neutralExpression: boolean;
  recentSixMonths: boolean;
  noHatsOrUniforms: boolean;
}
