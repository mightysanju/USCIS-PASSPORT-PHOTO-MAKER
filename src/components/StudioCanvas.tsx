import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Crosshair,
  Eye,
  FlipHorizontal2,
  RefreshCw,
  RotateCcw,
  SplitSquareHorizontal,
  Timer,
  Upload,
  VideoOff,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CameraController } from '../hooks/useCamera';
import { useLanguage } from '../i18n/LanguageContext';
import { BackgroundSettings, PhotoPreset, TransformState } from '../types/photo';
import { SegmentationOutput } from '../utils/aiSegmentation';
import { renderPassportCanvas, resolveBackgroundOption } from '../utils/imageEngine';

interface StudioCanvasProps {
  sourceImage: HTMLImageElement | null;
  preset: PhotoPreset;
  transform: TransformState;
  bgSettings: BackgroundSettings;
  segmentation: SegmentationOutput | null;
  isSegmenting: boolean;
  camera: CameraController;
  onTriggerUpload: () => void;
  onTryDemo: () => void;
  onChangeTransform: (updater: (prev: TransformState) => TransformState) => void;
  onAutoFrame: () => void;
  onResetTransform: () => void;
}

/**
 * Biometric framing overlay showing Forehead/Crown, Eye band, Chin line,
 * head oval, and vertical center axis.
 */
const CalibrationGuidesSvg: React.FC<{
  preset: PhotoPreset;
  foreheadLabel: string;
  eyeLabel: string;
  chinLabel: string;
}> = ({ preset, foreheadLabel, eyeLabel, chinLabel }) => {
  const targetHeadPct = (preset.headMinPct + preset.headMaxPct) / 2;
  const targetEyeFromBottom = (preset.eyeFromBottomMinPct + preset.eyeFromBottomMaxPct) / 2;
  const eyeCenterY = (1 - targetEyeFromBottom) * 100;

  // Approximate forehead / crown & chin Y positions around the eye band
  const foreheadY = Math.max(8, eyeCenterY - targetHeadPct * 43);
  const chinY = Math.min(88, foreheadY + targetHeadPct * 100);
  const headCenterY = (foreheadY + chinY) / 2;
  const eyeTopPct = (1 - preset.eyeFromBottomMaxPct) * 100;
  const eyeHeightPct = (preset.eyeFromBottomMaxPct - preset.eyeFromBottomMinPct) * 100;

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full z-10"
      aria-hidden="true"
    >
      {/* Eye Height Target Band (56–69% from bottom) */}
      <rect
        x="0"
        y={eyeTopPct}
        width="100"
        height={eyeHeightPct}
        fill="rgba(37, 99, 235, 0.09)"
      />
      <line
        x1="0"
        y1={eyeTopPct}
        x2="100"
        y2={eyeTopPct}
        stroke="rgba(37, 99, 235, 0.72)"
        strokeWidth="0.45"
        strokeDasharray="1.8 1.4"
      />
      <line
        x1="0"
        y1={eyeTopPct + eyeHeightPct}
        x2="100"
        y2={eyeTopPct + eyeHeightPct}
        stroke="rgba(37, 99, 235, 0.72)"
        strokeWidth="0.45"
        strokeDasharray="1.8 1.4"
      />

      {/* Forehead / Crown Horizontal Line */}
      <line
        x1="6"
        y1={foreheadY}
        x2="94"
        y2={foreheadY}
        stroke="rgba(16, 185, 129, 0.88)"
        strokeWidth="0.55"
        strokeDasharray="2.2 1.4"
      />

      {/* Chin Horizontal Line */}
      <line
        x1="6"
        y1={chinY}
        x2="94"
        y2={chinY}
        stroke="rgba(245, 158, 11, 0.9)"
        strokeWidth="0.55"
        strokeDasharray="2.2 1.4"
      />

      {/* Head Target Oval */}
      <ellipse
        cx="50"
        cy={headCenterY}
        rx="21.5"
        ry={(chinY - foreheadY) / 2}
        fill="none"
        stroke="rgba(16, 185, 129, 0.78)"
        strokeWidth="0.55"
        strokeDasharray="2 1.6"
      />

      {/* Center Vertical Axis */}
      <line
        x1="50"
        y1="4"
        x2="50"
        y2="96"
        stroke="rgba(148, 163, 184, 0.4)"
        strokeWidth="0.35"
      />

      {/* Crisp Pill Tags for Forehead, Eyes, Chin */}
      <g>
        <rect
          x="3"
          y={Math.max(1.5, foreheadY - 5.2)}
          width="19"
          height="4.6"
          rx="1.2"
          fill="rgba(15, 23, 42, 0.78)"
        />
        <text
          x="12.5"
          y={Math.max(1.5, foreheadY - 5.2) + 3.2}
          textAnchor="middle"
          fill="#6ee7b7"
          fontSize="2.7"
          fontFamily="monospace"
        >
          {foreheadLabel}
        </text>
      </g>

      <g>
        <rect
          x="79"
          y={eyeCenterY - 2.3}
          width="18"
          height="4.6"
          rx="1.2"
          fill="rgba(15, 23, 42, 0.78)"
        />
        <text
          x="88"
          y={eyeCenterY + 0.9}
          textAnchor="middle"
          fill="#93c5fd"
          fontSize="2.7"
          fontFamily="monospace"
        >
          {eyeLabel}
        </text>
      </g>

      <g>
        <rect
          x="3"
          y={Math.min(93.5, chinY + 0.9)}
          width="17"
          height="4.6"
          rx="1.2"
          fill="rgba(15, 23, 42, 0.78)"
        />
        <text
          x="11.5"
          y={Math.min(93.5, chinY + 0.9) + 3.2}
          textAnchor="middle"
          fill="#fcd34d"
          fontSize="2.7"
          fontFamily="monospace"
        >
          {chinLabel}
        </text>
      </g>
    </svg>
  );
};

export const StudioCanvas: React.FC<StudioCanvasProps> = ({
  sourceImage,
  preset,
  transform,
  bgSettings,
  segmentation,
  isSegmenting,
  camera,
  onTriggerUpload,
  onTryDemo,
  onChangeTransform,
  onAutoFrame,
  onResetTransform,
}) => {
  const { t } = useLanguage();
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    startOffsetX: number;
    startOffsetY: number;
  }>({ dragging: false, startX: 0, startY: 0, startOffsetX: 0, startOffsetY: 0 });

  const [showOverlay, setShowOverlay] = useState(true);
  const [compareBeforeAfter, setCompareBeforeAfter] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [circularPreview, setCircularPreview] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);
  const prevSourceRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (sourceImage && sourceImage !== prevSourceRef.current) {
      prevSourceRef.current = sourceImage;
      setShutterFlash(true);
      const timer = window.setTimeout(() => setShutterFlash(false), 280);
      return () => window.clearTimeout(timer);
    }
  }, [sourceImage]);

  const previewW = 540;
  const previewH = Math.round(previewW / preset.aspectRatio);

  useEffect(() => {
    setCircularPreview(false);
  }, [preset.id]);

  useEffect(() => {
    if (camera.cameraActive || !sourceImage || !mainCanvasRef.current) return;
    renderPassportCanvas({
      canvas: mainCanvasRef.current,
      sourceImage,
      width: previewW,
      height: previewH,
      preset,
      transform,
      bgSettings,
      segmentation,
    });

    if (compareBeforeAfter && originalCanvasRef.current) {
      renderPassportCanvas({
        canvas: originalCanvasRef.current,
        sourceImage,
        width: previewW,
        height: previewH,
        preset,
        transform,
        bgSettings,
        segmentation,
        forceOriginal: true,
      });
    }
  }, [
    camera.cameraActive,
    sourceImage,
    previewW,
    previewH,
    preset,
    transform,
    bgSettings,
    segmentation,
    compareBeforeAfter,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (camera.cameraActive || !sourceImage) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: transform.offsetX,
      startOffsetY: transform.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (camera.cameraActive || !dragStateRef.current.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - dragStateRef.current.startX) / Math.max(1, rect.width);
    const dy = (e.clientY - dragStateRef.current.startY) / Math.max(1, rect.height);

    onChangeTransform((prev) => ({
      ...prev,
      offsetX: Math.max(
        -0.55,
        Math.min(0.55, Number((dragStateRef.current.startOffsetX + dx).toFixed(3)))
      ),
      offsetY: Math.max(
        -0.55,
        Math.min(0.55, Number((dragStateRef.current.startOffsetY + dy).toFixed(3)))
      ),
    }));
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const bgOpt = resolveBackgroundOption(bgSettings);
  const isTransparent = !camera.cameraActive && bgSettings.enabled && bgOpt.type === 'transparent';
  const isCircle = circularPreview && !camera.cameraActive;

  return (
    <div className="space-y-2 lg:space-y-4">
      {/* Top Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 lg:gap-2">
        <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className={`inline-flex h-7 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
              showOverlay
                ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <Eye className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span>{showOverlay ? t.canvas.guidesOn : t.canvas.guidesOff}</span>
          </button>

          <button
            type="button"
            onClick={() => setCompareBeforeAfter((v) => !v)}
            disabled={!sourceImage}
            className={`inline-flex h-7 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop disabled:opacity-40 ${
              compareBeforeAfter
                ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <SplitSquareHorizontal
              className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]"
              strokeWidth={1.5}
            />
            <span>{t.canvas.compare}</span>
          </button>

          {preset.supportsCircularPreview && (
            <button
              type="button"
              onClick={() => setCircularPreview((v) => !v)}
              className={`inline-flex h-7 lg:h-9 items-center rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
                circularPreview
                  ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                  : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
              }`}
            >
              {t.canvas.circleView}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            onClick={onAutoFrame}
            disabled={!sourceImage}
            className="inline-flex h-7 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border border-[#ededed]/12 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] disabled:opacity-40 transition-colors duration-150 ease-unslop"
          >
            <Crosshair className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span>{t.canvas.autoFrame}</span>
          </button>
          <button
            type="button"
            onClick={onResetTransform}
            disabled={!sourceImage}
            className="inline-flex h-7 w-7 lg:h-9 lg:w-9 items-center justify-center rounded-lg border border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed] disabled:opacity-40 transition-colors duration-150 ease-unslop"
            title={t.canvas.resetTitle}
            aria-label={t.canvas.resetTitle}
          >
            <RotateCcw className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Physical Photo Card Portrait Frame */}
      <div className="flex justify-center py-0.5 lg:py-2">
        <div
          className={
            isCircle
              ? 'relative'
              : 'relative rounded-md bg-[#fafaf8] p-2 sm:p-2.5 pb-6 sm:pb-7 shadow-[0_18px_46px_rgba(0,0,0,0.55),0_2px_8px_rgba(0,0,0,0.35)] ring-1 ring-black/15'
          }
        >
          {/* Corner crop ticks printed in the physical photo card paper margin */}
          {!isCircle && (
            <>
              <span className="pointer-events-none absolute top-1 left-1 h-2 w-2 border-t border-l border-neutral-400/70" />
              <span className="pointer-events-none absolute top-1 right-1 h-2 w-2 border-t border-r border-neutral-400/70" />
              <span className="pointer-events-none absolute bottom-1 left-1 h-2 w-2 border-b border-l border-neutral-400/70" />
              <span className="pointer-events-none absolute bottom-1 right-1 h-2 w-2 border-b border-r border-neutral-400/70" />
            </>
          )}

          {/* Inner Portrait Canvas Container */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ aspectRatio: `${preset.aspectRatio}` }}
            className={`relative h-[min(36dvh,288px)] w-auto max-w-full lg:h-auto lg:w-[360px] select-none overflow-hidden touch-none ${
              sourceImage ? 'cursor-grab active:cursor-grabbing' : ''
            } ${isCircle ? 'rounded-full border border-[#ededed]/20' : 'rounded-[2px] border border-neutral-300/80'} ${
              isTransparent ? 'checker-bg' : 'bg-[#0f0f10]'
            }`}
          >
            {sourceImage ? (
              <>
                <canvas ref={mainCanvasRef} className="block h-full w-full object-contain" />

                {compareBeforeAfter && (
                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                  >
                    <canvas ref={originalCanvasRef} className="block h-full w-full object-contain" />
                    <span className="absolute top-2.5 left-2.5 rounded bg-[#0f0f10]/80 px-2 py-0.5 font-mono text-xs text-[#ededed]">
                      {t.canvas.originalTag}
                    </span>
                  </div>
                )}

                {compareBeforeAfter && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#ededed]"
                    style={{ left: `${splitPct}%` }}
                  />
                )}
              </>
            ) : (
              <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-3 lg:p-6 text-center">
                <p className="text-xs lg:text-sm font-medium text-[#ededed]">
                  {t.studio.presets[preset.id].shortLabel}
                </p>
                <p className="mt-0.5 hidden lg:block max-w-[260px] text-xs text-[#a1a1a6]">
                  {t.canvas.idlePrompt}
                </p>

                {camera.cameraError && (
                  <div className="mt-2 max-w-[240px] rounded-lg border border-[#e5484d]/40 bg-[#0f0f10]/90 px-2.5 py-1.5 text-xs text-[#ededed]">
                    {camera.cameraError}
                  </div>
                )}

                <div className="mt-2.5 lg:mt-4 flex flex-col gap-1.5 lg:gap-2 w-full max-w-[190px] lg:max-w-[220px]">
                  <button
                    type="button"
                    onClick={() => camera.startCamera()}
                    className="inline-flex h-9 lg:h-10 items-center justify-center gap-1.5 lg:gap-2 rounded-lg bg-[#ededed] px-2.5 lg:px-3 text-xs font-medium text-[#0f0f10] hover:bg-white transition-colors duration-150 ease-unslop"
                  >
                    <Camera className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.5} />
                    <span>{t.canvas.openCamera}</span>
                  </button>
                  <div className="grid grid-cols-2 gap-1.5 lg:gap-2">
                    <button
                      type="button"
                      onClick={onTriggerUpload}
                      className="inline-flex h-8 lg:h-9 items-center justify-center gap-1 rounded-lg border border-[#ededed]/15 bg-[#19191b]/90 px-2 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                      <span>{t.canvas.upload}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onTryDemo}
                      className="inline-flex h-8 lg:h-9 items-center justify-center rounded-lg border border-[#ededed]/15 bg-[#19191b]/90 px-2 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                    >
                      {t.canvas.demo}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showOverlay && !camera.cameraActive && (
              <CalibrationGuidesSvg
                preset={preset}
                foreheadLabel={t.canvas.foreheadLine}
                eyeLabel={t.canvas.eyeLine}
                chinLabel={t.canvas.chinLine}
              />
            )}

            {isSegmenting && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0f0f10]/75">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#ededed] border-t-transparent" />
                <span className="mt-2 text-xs font-medium text-[#ededed]">{t.canvas.segmenting}</span>
              </div>
            )}

            {shutterFlash && (
              <div className="pointer-events-none absolute inset-0 z-30 bg-white animate-shutter-flash" />
            )}
          </div>

          {/* Printed Photo Card Spec Strip along the bottom white paper margin */}
          {!isCircle && (
            <div className="pointer-events-none absolute bottom-1.5 left-3 right-3 flex items-center justify-between font-mono text-[10px] tabular-nums text-neutral-500">
              <span>{preset.printSizeLabel}</span>
              <span>
                {preset.standardWidth}×{preset.standardHeight} px · sRGB
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Before / After Split Slider */}
      {!camera.cameraActive && compareBeforeAfter && sourceImage && (
        <div className="mx-auto flex max-w-[380px] items-center gap-3 rounded-lg border border-[#ededed]/8 bg-[#141415] px-3 py-1.5 lg:py-2">
          <span className="text-xs text-[#a1a1a6]">{t.canvas.split}</span>
          <input
            type="range"
            min={5}
            max={95}
            value={splitPct}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            className="studio-slider flex-1"
            aria-label={t.canvas.split}
          />
          <span className="font-mono text-xs tabular-nums text-[#ededed]">{splitPct}%</span>
        </div>
      )}

      {/* Uniform Zoom & Flip Controls */}
      {!camera.cameraActive && sourceImage && (
        <div className="mx-auto flex max-w-[380px] items-center gap-2 rounded-lg border border-[#ededed]/8 bg-[#141415] px-3 py-1 lg:py-2">
          <button
            type="button"
            onClick={() =>
              onChangeTransform((p) => ({
                ...p,
                zoom: Math.max(0.75, Number((p.zoom - 0.06).toFixed(2))),
              }))
            }
            className="p-1 text-[#a1a1a6] hover:text-[#ededed]"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <input
            type="range"
            min={0.75}
            max={2.6}
            step={0.01}
            value={transform.zoom}
            onChange={(e) =>
              onChangeTransform((p) => ({ ...p, zoom: Number(e.target.value) }))
            }
            className="studio-slider flex-1"
            aria-label="Zoom"
          />
          <button
            type="button"
            onClick={() =>
              onChangeTransform((p) => ({
                ...p,
                zoom: Math.min(2.6, Number((p.zoom + 0.06).toFixed(2))),
              }))
            }
            className="p-1 text-[#a1a1a6] hover:text-[#ededed]"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <span className="w-11 text-right font-mono text-xs tabular-nums text-[#ededed]">
            {Math.round(transform.zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onChangeTransform((p) => ({ ...p, flipH: !p.flipH }))}
            className={`rounded p-1 transition-colors duration-150 ease-unslop ${
              transform.flipH ? 'bg-[#232325] text-[#ededed]' : 'text-[#a1a1a6] hover:text-[#ededed]'
            }`}
            aria-label="Flip horizontal"
          >
            <FlipHorizontal2 className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Centered Full-Page Capture Viewport Overlay */}
      {camera.cameraActive && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.canvas.liveCamera}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0c0c0e]/95 backdrop-blur-md px-4 py-4 sm:p-6 animate-panel-in"
        >
          {/* Top Bar */}
          <div className="flex w-full max-w-3xl items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
              <span className="text-sm font-medium text-[#ededed]">
                {t.studio.presets[preset.id].shortLabel}
              </span>
              <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#85858b]">
                {preset.printSizeLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowOverlay((v) => !v)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
                  showOverlay
                    ? 'border-[#ededed]/25 bg-[#232325] text-[#ededed]'
                    : 'border-[#ededed]/10 bg-[#141415] text-[#a1a1a6]'
                }`}
              >
                <Eye className="h-4 w-4" strokeWidth={1.5} />
                <span>{showOverlay ? t.canvas.guidesOn : t.canvas.guidesOff}</span>
              </button>

              <button
                type="button"
                onClick={camera.stopCamera}
                aria-label={t.canvas.closeCamera}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
                <span>{t.canvas.closeCamera}</span>
              </button>
            </div>
          </div>

          {/* Center Photo Card Viewfinder */}
          <div className="my-auto flex flex-col items-center justify-center">
            <div className="relative rounded-md bg-[#fafaf8] p-2.5 sm:p-3 pb-7 sm:pb-8 shadow-[0_24px_64px_rgba(0,0,0,0.75)] ring-1 ring-black/20">
              <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l border-neutral-400/75" />
              <span className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t border-r border-neutral-400/75" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b border-l border-neutral-400/75" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-neutral-400/75" />

              <div
                style={{
                  width: preset.aspectRatio < 1 ? 'min(74vw, 42dvh, 350px)' : 'min(82vw, 48dvh, 420px)',
                  aspectRatio: `${preset.aspectRatio}`,
                }}
                className="relative overflow-hidden rounded-[2px] border border-neutral-300 bg-[#0f0f10]"
              >
                <video
                  ref={camera.videoRef}
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${camera.mirrorPreview ? '-scale-x-100' : ''}`}
                />

                {showOverlay && (
                  <CalibrationGuidesSvg
                    preset={preset}
                    foreheadLabel={t.canvas.foreheadLine}
                    eyeLabel={t.canvas.eyeLine}
                    chinLabel={t.canvas.chinLine}
                  />
                )}

                {camera.countdown !== null && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0f0f10]/65">
                    <span className="font-mono text-7xl font-medium tabular-nums text-[#ededed]">
                      {camera.countdown}
                    </span>
                  </div>
                )}
              </div>

              <div className="pointer-events-none absolute bottom-1.5 left-3 right-3 flex items-center justify-between font-mono text-[10px] tabular-nums text-neutral-500">
                <span>{preset.printSizeLabel}</span>
                <span>
                  {preset.standardWidth}×{preset.standardHeight} px · sRGB
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Centered Shutter Controls */}
          <div className="w-full max-w-md space-y-2.5 text-center">
            <p className="text-xs text-[#a1a1a6]">{t.canvas.captureHint}</p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={camera.cycleTimer}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3.5 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
              >
                <Timer className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
                <span className="font-mono tabular-nums">
                  {camera.timerSec === 0 ? t.canvas.timerOff : `${camera.timerSec}s`}
                </span>
              </button>

              <button
                type="button"
                onClick={camera.handleShutterClick}
                disabled={camera.countdown !== null}
                className="inline-flex h-12 min-w-[164px] items-center justify-center gap-2 rounded-full bg-[#ededed] px-6 text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.97] transition-[background-color,transform] duration-150 ease-unslop"
              >
                <Camera className="h-4 w-4" strokeWidth={1.75} />
                <span>
                  {camera.countdown !== null
                    ? `${t.canvas.capturingIn} ${camera.countdown}`
                    : t.canvas.capturePhoto}
                </span>
              </button>

              <button
                type="button"
                onClick={camera.handleSwitchCamera}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3.5 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
              >
                <RefreshCw className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
                <span>{camera.facingMode === 'user' ? t.canvas.front : t.canvas.rear}</span>
              </button>

              <button
                type="button"
                onClick={camera.toggleMirror}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                aria-label="Mirror"
              >
                <FlipHorizontal2 className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={camera.stopCamera}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#e5484d]/35 bg-[#19191b] px-3.5 text-xs font-medium text-[#e5484d] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
              >
                <VideoOff className="h-4 w-4" strokeWidth={1.5} />
                <span>{t.canvas.stop}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
