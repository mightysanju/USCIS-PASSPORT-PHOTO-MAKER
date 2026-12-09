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

  const headCenterY =
    100 - ((preset.eyeFromBottomMinPct + preset.eyeFromBottomMaxPct) / 2) * 100 + 6;
  const eyeTopPct = (1 - preset.eyeFromBottomMaxPct) * 100;
  const eyeHeightPct = (preset.eyeFromBottomMaxPct - preset.eyeFromBottomMinPct) * 100;

  return (
    <div className="space-y-2 lg:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 lg:gap-2">
        <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className={`inline-flex h-8 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
              showOverlay
                ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <Eye className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span>{showOverlay ? t.canvas.guidesOn : t.canvas.guidesOff}</span>
          </button>

          {!camera.cameraActive && (
            <>
              <button
                type="button"
                onClick={() => setCompareBeforeAfter((v) => !v)}
                disabled={!sourceImage}
                className={`inline-flex h-8 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop disabled:opacity-40 ${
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
                  className={`inline-flex h-8 lg:h-9 items-center rounded-lg border px-2.5 lg:px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
                    circularPreview
                      ? 'border-[#ededed]/20 bg-[#232325] text-[#ededed]'
                      : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
                  }`}
                >
                  {t.canvas.circleView}
                </button>
              )}
            </>
          )}
        </div>

        {!camera.cameraActive ? (
          <div className="flex items-center gap-1.5 lg:gap-2">
            <button
              type="button"
              onClick={onAutoFrame}
              disabled={!sourceImage}
              className="inline-flex h-8 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-lg border border-[#ededed]/12 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] disabled:opacity-40 transition-colors duration-150 ease-unslop"
            >
              <Crosshair className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-[#a1a1a6]" strokeWidth={1.5} />
              <span>{t.canvas.autoFrame}</span>
            </button>
            <button
              type="button"
              onClick={onResetTransform}
              disabled={!sourceImage}
              className="inline-flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-lg border border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed] disabled:opacity-40 transition-colors duration-150 ease-unslop"
              title={t.canvas.resetTitle}
              aria-label={t.canvas.resetTitle}
            >
              <RotateCcw className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <span className="font-mono text-xs text-[#4cc38a]">{t.canvas.liveCamera}</span>
        )}
      </div>

      {/* Unified Single Calibrated Stage */}
      <div className="flex justify-center py-0.5 lg:py-2">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ aspectRatio: `${preset.aspectRatio}` }}
          className={`relative h-[min(39dvh,310px)] w-auto max-w-full lg:h-auto lg:w-full lg:max-w-[380px] select-none overflow-hidden border border-[#ededed]/15 touch-none ${
            !camera.cameraActive && sourceImage ? 'cursor-grab active:cursor-grabbing' : ''
          } ${circularPreview && !camera.cameraActive ? 'rounded-full' : 'rounded-xl'} ${
            isTransparent ? 'checker-bg' : 'bg-[#0f0f10]'
          }`}
        >
          {(!circularPreview || camera.cameraActive) && (
            <>
              <span className="pointer-events-none absolute top-2 left-2 z-10 h-2.5 w-2.5 border-t border-l border-[#ededed]/35" />
              <span className="pointer-events-none absolute top-2 right-2 z-10 h-2.5 w-2.5 border-t border-r border-[#ededed]/35" />
              <span className="pointer-events-none absolute bottom-2 left-2 z-10 h-2.5 w-2.5 border-b border-l border-[#ededed]/35" />
              <span className="pointer-events-none absolute bottom-2 right-2 z-10 h-2.5 w-2.5 border-b border-r border-[#ededed]/35" />
            </>
          )}

          {camera.cameraActive ? (
            <>
              <video
                ref={camera.videoRef}
                playsInline
                muted
                className={`h-full w-full object-cover ${camera.mirrorPreview ? '-scale-x-100' : ''}`}
              />

              <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between text-xs font-mono">
                <span className="rounded border border-[#ededed]/15 bg-[#0f0f10]/80 px-2 py-0.5 text-[#ededed]">
                  {t.canvas.headInOval}
                </span>
                <span className="rounded border border-[#ededed]/15 bg-[#0f0f10]/80 px-2 py-0.5 text-[#ededed]">
                  {t.canvas.eyesInBand}
                </span>
              </div>

              {camera.countdown !== null && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0f0f10]/65">
                  <span className="font-mono text-6xl font-medium tabular-nums text-[#ededed]">
                    {camera.countdown}
                  </span>
                </div>
              )}
            </>
          ) : sourceImage ? (
            <>
              <canvas ref={mainCanvasRef} className="block h-full w-full object-contain" />

              {compareBeforeAfter && (
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                >
                  <canvas ref={originalCanvasRef} className="block h-full w-full object-contain" />
                  <span className="absolute top-3 left-3 rounded bg-[#0f0f10]/80 px-2 py-0.5 font-mono text-xs text-[#ededed]">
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

          {showOverlay && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <rect
                x="0"
                y={eyeTopPct}
                width="100"
                height={eyeHeightPct}
                fill="rgba(59, 130, 246, 0.08)"
              />
              <line
                x1="0"
                y1={eyeTopPct}
                x2="100"
                y2={eyeTopPct}
                stroke="rgba(59, 130, 246, 0.7)"
                strokeWidth="0.45"
                strokeDasharray="1.8 1.4"
              />
              <line
                x1="0"
                y1={eyeTopPct + eyeHeightPct}
                x2="100"
                y2={eyeTopPct + eyeHeightPct}
                stroke="rgba(59, 130, 246, 0.7)"
                strokeWidth="0.45"
                strokeDasharray="1.8 1.4"
              />
              <ellipse
                cx="50"
                cy={headCenterY}
                rx="22"
                ry={((preset.headMinPct + preset.headMaxPct) / 2) * 50}
                fill="none"
                stroke="rgba(76, 195, 138, 0.8)"
                strokeWidth="0.55"
                strokeDasharray="2.2 1.6"
              />
              <line
                x1="50"
                y1="4"
                x2="50"
                y2="96"
                stroke="rgba(237, 237, 237, 0.25)"
                strokeWidth="0.35"
              />
            </svg>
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

      {camera.cameraActive && (
        <div className="mx-auto flex max-w-[380px] flex-wrap items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            onClick={camera.handleShutterClick}
            disabled={camera.countdown !== null}
            className="inline-flex h-9 lg:h-11 flex-1 basis-[130px] items-center justify-center gap-2 rounded-lg bg-[#ededed] px-3 lg:px-4 text-xs lg:text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
          >
            <Camera className="h-4 w-4" strokeWidth={1.5} />
            <span>
              {camera.countdown !== null
                ? `${t.canvas.capturingIn} ${camera.countdown}`
                : t.canvas.capturePhoto}
            </span>
          </button>

          <button
            type="button"
            onClick={camera.cycleTimer}
            className="inline-flex h-9 lg:h-11 items-center gap-1.5 rounded-lg border border-[#ededed]/10 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
          >
            <Timer className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span className="font-mono tabular-nums">
              {camera.timerSec === 0 ? t.canvas.timerOff : `${camera.timerSec}s`}
            </span>
          </button>

          <button
            type="button"
            onClick={camera.handleSwitchCamera}
            className="inline-flex h-9 lg:h-11 items-center gap-1.5 rounded-lg border border-[#ededed]/10 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
          >
            <RefreshCw className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span>{camera.facingMode === 'user' ? t.canvas.front : t.canvas.rear}</span>
          </button>

          <button
            type="button"
            onClick={camera.toggleMirror}
            className="inline-flex h-9 lg:h-11 items-center gap-1.5 rounded-lg border border-[#ededed]/10 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
            aria-label="Mirror"
          >
            <FlipHorizontal2 className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={camera.stopCamera}
            className="inline-flex h-9 lg:h-11 items-center gap-1.5 rounded-lg border border-[#e5484d]/35 bg-[#232325] px-2.5 lg:px-3 text-xs font-medium text-[#e5484d] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
          >
            <VideoOff className="h-4 w-4" strokeWidth={1.5} />
            <span>{t.canvas.stop}</span>
          </button>
        </div>
      )}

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
    </div>
  );
};
