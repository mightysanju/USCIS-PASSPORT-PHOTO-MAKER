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
import { closeDialogWithTransition } from '../utils/viewTransitions';
import { StudioSlider } from './StudioSlider';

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
  const [dialogRendered, setDialogRendered] = useState(false);
  const [toolbarActiveIndex, setToolbarActiveIndex] = useState(0);
  const prevSourceRef = useRef<HTMLImageElement | null>(null);
  const cameraDialogRef = useRef<HTMLDialogElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dialog = cameraDialogRef.current;
    if (!dialog) return;

    if (camera.cameraActive) {
      setDialogRendered(true);
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Ignore if already modal
        }
      }
    } else if (dialog.open) {
      let cancelled = false;
      void closeDialogWithTransition(dialog).then(() => {
        if (!cancelled) setDialogRendered(false);
      });
      return () => {
        cancelled = true;
      };
    } else {
      setDialogRendered(false);
    }
  }, [camera.cameraActive]);

  const handleToolbarKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const bar = toolbarRef.current;
    if (!bar) return;
    const items = Array.from(bar.querySelectorAll<HTMLButtonElement>('button'));
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIdx === -1) return;

    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % items.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setToolbarActiveIndex(nextIdx);
      items[nextIdx]?.focus();
    }
  };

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
        -0.85,
        Math.min(0.85, Number((dragStateRef.current.startOffsetX + dx).toFixed(3)))
      ),
      offsetY: Math.max(
        -0.85,
        Math.min(0.85, Number((dragStateRef.current.startOffsetY + dy).toFixed(3)))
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
      <div
        ref={toolbarRef}
        role="toolbar"
        aria-label={t.studio.toolbarLabel}
        onKeyDown={handleToolbarKeyDown}
        onFocusCapture={(e) => {
          const bar = toolbarRef.current;
          if (!bar) return;
          const items = Array.from(bar.querySelectorAll<HTMLButtonElement>('button'));
          const targetBtn = (e.target as HTMLElement).closest('button');
          if (!targetBtn) return;
          const idx = items.indexOf(targetBtn);
          if (idx >= 0) setToolbarActiveIndex(idx);
        }}
        className="flex flex-wrap items-center justify-between gap-1.5 lg:gap-2"
      >
        <div role="group" aria-label={t.canvas.guidesOn} className="flex flex-wrap items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            tabIndex={toolbarActiveIndex === 0 ? 0 : -1}
            aria-pressed={showOverlay}
            onClick={() => setShowOverlay((v) => !v)}
            className={`inline-flex h-7 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
              showOverlay
                ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <Eye className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]" strokeWidth={1.5} aria-hidden="true" />
            <span>{showOverlay ? t.canvas.guidesOn : t.canvas.guidesOff}</span>
          </button>

          <button
            type="button"
            tabIndex={toolbarActiveIndex === 1 ? 0 : -1}
            aria-pressed={compareBeforeAfter}
            aria-disabled={!sourceImage}
            onClick={() => {
              if (!sourceImage) return;
              setCompareBeforeAfter((v) => !v);
            }}
            className={`inline-flex h-7 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop aria-disabled:opacity-40 aria-disabled:cursor-not-allowed ${
              compareBeforeAfter
                ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <SplitSquareHorizontal
              className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{t.canvas.compare}</span>
          </button>

          {preset.supportsCircularPreview && (
            <button
              type="button"
              tabIndex={toolbarActiveIndex === 2 ? 0 : -1}
              aria-pressed={circularPreview}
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

        <span role="separator" aria-orientation="vertical" className="hidden sm:block h-5 w-px bg-[#ededed]/10" />

        <div role="group" aria-label={t.canvas.autoFrame} className="flex items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            tabIndex={toolbarActiveIndex === (preset.supportsCircularPreview ? 3 : 2) ? 0 : -1}
            aria-disabled={!sourceImage}
            onClick={() => {
              if (!sourceImage) return;
              onAutoFrame();
            }}
            className="inline-flex h-7 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border border-[#ededed]/12 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] aria-disabled:opacity-40 aria-disabled:cursor-not-allowed transition-colors duration-150 ease-unslop"
          >
            <Crosshair className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.canvas.autoFrame}</span>
          </button>
          <button
            type="button"
            tabIndex={toolbarActiveIndex === (preset.supportsCircularPreview ? 4 : 3) ? 0 : -1}
            aria-disabled={!sourceImage}
            onClick={() => {
              if (!sourceImage) return;
              onResetTransform();
            }}
            className="inline-flex h-7 w-7 lg:h-9 lg:w-9 items-center justify-center rounded-lg border border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed] aria-disabled:opacity-40 aria-disabled:cursor-not-allowed transition-colors duration-150 ease-unslop"
            title={t.canvas.resetTitle}
            aria-label={t.canvas.resetTitle}
          >
            <RotateCcw className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Clean Professional Darkroom Portrait Stage */}
      <div className="flex justify-center py-0.5 lg:py-2">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ aspectRatio: `${preset.aspectRatio}` }}
          className={`relative h-[min(39dvh,310px)] w-auto max-w-full lg:h-auto lg:w-[372px] select-none overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.45)] touch-none ${
            sourceImage ? 'cursor-grab active:cursor-grabbing' : ''
          } ${isCircle ? 'rounded-full border border-[#ededed]/20' : 'rounded-xl border border-[#ededed]/15'} ${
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
      </div>

      {/* Before / After Split Slider */}
      {!camera.cameraActive && compareBeforeAfter && sourceImage && (
        <div className="mx-auto flex max-w-[380px] items-center gap-3 rounded-lg border border-[#ededed]/8 bg-[#141415] px-3 py-1.5 lg:py-2">
          <span className="text-xs text-[#a1a1a6]">{t.canvas.split}</span>
          <StudioSlider
            min={5}
            max={95}
            value={splitPct}
            onChange={(val) => setSplitPct(val)}
            ariaLabel={t.canvas.split}
            ariaValueText={`${splitPct}%`}
            className="flex-1"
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
                zoom: Math.max(0.65, Number((p.zoom - 0.06).toFixed(2))),
              }))
            }
            className="p-1 text-[#a1a1a6] hover:text-[#ededed]"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <StudioSlider
            min={0.65}
            max={2.6}
            step={0.01}
            value={transform.zoom}
            onChange={(val) => onChangeTransform((p) => ({ ...p, zoom: val }))}
            ariaLabel="Zoom"
            ariaValueText={`${Math.round(transform.zoom * 100)}%`}
            className="flex-1"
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

      {/* Native Top-Layer Capture Viewport Modal */}
      <dialog
        ref={cameraDialogRef}
        aria-label={t.canvas.liveCamera}
        onCancel={(e) => {
          e.preventDefault();
          camera.stopCamera();
        }}
        onClose={() => {
          if (camera.cameraActive) {
            camera.stopCamera();
          }
        }}
        className="camera-dialog"
      >
        {dialogRendered && (
          <>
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
                  aria-pressed={showOverlay}
                  onClick={() => setShowOverlay((v) => !v)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
                    showOverlay
                      ? 'border-[#ededed]/25 bg-[#232325] text-[#ededed]'
                      : 'border-[#ededed]/10 bg-[#141415] text-[#a1a1a6]'
                  }`}
                >
                  <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>{showOverlay ? t.canvas.guidesOn : t.canvas.guidesOff}</span>
                </button>

                <button
                  type="button"
                  onClick={camera.stopCamera}
                  aria-label={t.canvas.closeCamera}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.canvas.closeCamera}</span>
                </button>
              </div>
            </div>

            {/* Center Viewfinder (Clean Darkroom Frame) */}
            <div className="my-auto flex flex-col items-center justify-center">
              <div
                style={{
                  width: preset.aspectRatio < 1 ? 'min(74vw, 44dvh, 360px)' : 'min(86vw, 52dvh, 440px)',
                  aspectRatio: `${preset.aspectRatio}`,
                }}
                className="relative overflow-hidden rounded-xl border border-[#ededed]/20 bg-[#0f0f10] shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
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
            </div>

            {/* Bottom Centered Shutter Controls */}
            <div className="w-full max-w-md space-y-2.5 text-center">
              <p className="text-xs text-[#a1a1a6]">{t.canvas.captureHint}</p>

              {camera.cameras.length > 0 && (
                <div className="flex justify-center">
                  <select
                    aria-label={t.capture.selectCamera}
                    value={camera.selectedDeviceId}
                    onChange={(e) => void camera.selectCamera(e.target.value)}
                    className="graphite-select h-9 w-full max-w-[280px] rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs text-[#ededed] focus:border-[#ededed]/30 focus:outline-none"
                  >
                    {camera.selectedDeviceId === '' && (
                      <option value="">{t.capture.defaultCamera}</option>
                    )}
                    {camera.cameras.map((cam) => (
                      <option key={cam.deviceId} value={cam.deviceId}>
                        {cam.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={camera.cycleTimer}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3.5 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                >
                  <Timer className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} aria-hidden="true" />
                  <span className="font-mono tabular-nums">
                    {camera.timerSec === 0 ? t.canvas.timerOff : `${camera.timerSec}s`}
                  </span>
                </button>

                <button
                  type="button"
                  autoFocus
                  onClick={camera.handleShutterClick}
                  disabled={camera.countdown !== null}
                  className="inline-flex h-12 min-w-[164px] items-center justify-center gap-2 rounded-full bg-[#ededed] px-6 text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.97] transition-[background-color,transform] duration-150 ease-unslop"
                >
                  <Camera className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
                  <RefreshCw className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{camera.facingMode === 'user' ? t.canvas.front : t.canvas.rear}</span>
                </button>

                <button
                  type="button"
                  onClick={camera.toggleMirror}
                  aria-pressed={camera.mirrorPreview}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs font-medium text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                  aria-label="Mirror"
                >
                  <FlipHorizontal2 className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={camera.stopCamera}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#e5484d]/35 bg-[#19191b] px-3.5 text-xs font-medium text-[#e5484d] hover:bg-[#232325] transition-colors duration-150 ease-unslop"
                >
                  <VideoOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.canvas.stop}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
};
