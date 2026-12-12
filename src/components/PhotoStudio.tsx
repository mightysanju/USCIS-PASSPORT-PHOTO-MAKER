import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  Layers,
  LucideIcon,
  Sliders,
} from 'lucide-react';
import { PHOTO_PRESETS } from '../config/presets';
import { USCIS_FORMS, UscisFormCode } from '../config/uscisForms';
import { useCamera } from '../hooks/useCamera';
import { useLanguage } from '../i18n/LanguageContext';
import {
  BackgroundSettings,
  ManualChecklistState,
  PresetCategory,
  PresetId,
  TransformState,
} from '../types/photo';
import { segmentAndDetectPortrait, SegmentationOutput } from '../utils/aiSegmentation';
import {
  analyzeCompliance,
  computeAutoFrameTransform,
  DEFAULT_BACKGROUND_SETTINGS,
  DEFAULT_TRANSFORM,
  exportUnderMaxBytes,
  renderPassportCanvas,
} from '../utils/imageEngine';
import { BackgroundControls } from './BackgroundControls';
import { CameraCapture } from './CameraCapture';
import { CompliancePanel } from './CompliancePanel';
import { ExportPanel } from './ExportPanel';
import { StudioCanvas } from './StudioCanvas';
import { StudioSlider } from './StudioSlider';
import { StudioToast } from './StudioToast';

type StudioTab = 'capture' | 'background' | 'frame' | 'checks' | 'export';

interface PhotoStudioProps {
  activePresetId: PresetId;
  onSelectPreset: (id: PresetId) => void;
  activeFormCode?: UscisFormCode;
  onSelectFormCode?: (code: UscisFormCode) => void;
  externalSourceImage: HTMLImageElement | null;
  cameraAutoStartSignal: number;
  onComplianceSummaryChange?: (score: number, status: 'ready' | 'review' | 'action-needed') => void;
  openExportSignal?: number;
}

export const PhotoStudio: React.FC<PhotoStudioProps> = ({
  activePresetId,
  onSelectPreset,
  activeFormCode = 'I-765',
  onSelectFormCode,
  externalSourceImage,
  cameraAutoStartSignal,
  onComplianceSummaryChange,
  openExportSignal,
}) => {
  const { t } = useLanguage();
  const preset = PHOTO_PRESETS[activePresetId];
  const presetCopy = t.studio.presets[activePresetId];

  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [segmentation, setSegmentation] = useState<SegmentationOutput | null>(null);
  const [isSegmenting, setIsSegmenting] = useState(false);

  const [transform, setTransform] = useState<TransformState>(DEFAULT_TRANSFORM);
  const [bgSettings, setBgSettings] = useState<BackgroundSettings>(DEFAULT_BACKGROUND_SETTINGS);
  const [activeTab, setActiveTab] = useState<StudioTab>('capture');
  const [estimatedBytes, setEstimatedBytes] = useState(95 * 1024);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const desktopTablistRef = useRef<HTMLDivElement | null>(null);
  const mobileTablistRef = useRef<HTMLDivElement | null>(null);

  const [manualChecklist, setManualChecklist] = useState<ManualChecklistState>({
    noGlasses: true,
    neutralExpression: true,
    recentSixMonths: true,
    noHatsOrUniforms: true,
  });

  const hiddenUploadRef = useRef<HTMLInputElement | null>(null);

  const processLoadedImage = useCallback(
    async (
      img: HTMLImageElement,
      targetPreset = preset,
      options: { preserveViewfinderFraming?: boolean } = {}
    ) => {
      setSourceImage(img);
      setIsSegmenting(true);
      setActiveTab('background');

      try {
        const seg = await segmentAndDetectPortrait(img);
        setSegmentation(seg);
        if (options.preserveViewfinderFraming) {
          // Keep full sensor framing (zoom 1.0, centered) so surrounding pixels remain available for panning
          setTransform({ ...DEFAULT_TRANSFORM, zoom: 1.0, offsetX: 0, offsetY: 0 });
        } else {
          const autoTx = computeAutoFrameTransform(
            img.naturalWidth,
            img.naturalHeight,
            targetPreset,
            seg.face
          );
          setTransform(autoTx);
        }
      } finally {
        setIsSegmenting(false);
      }
    },
    [preset]
  );

  const handleCaptureCanvas = useCallback(
    (canvas: HTMLCanvasElement) => {
      const img = new Image();
      img.onload = () => {
        processLoadedImage(img, preset, { preserveViewfinderFraming: true });
        setToastMessage(t.studio.toastPhotoCaptured);
      };
      img.src = canvas.toDataURL('image/png');
    },
    [preset, processLoadedImage, t.studio.toastPhotoCaptured]
  );

  const camera = useCamera(handleCaptureCanvas);

  useEffect(() => {
    if (externalSourceImage) {
      camera.stopCamera();
      processLoadedImage(externalSourceImage, preset);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSourceImage]);

  useEffect(() => {
    if (cameraAutoStartSignal > 0) {
      setActiveTab('capture');
      camera.startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraAutoStartSignal]);

  useEffect(() => {
    if (openExportSignal && openExportSignal > 0) {
      setActiveTab('export');
    }
  }, [openExportSignal]);

  const handlePresetSwitch = (nextId: PresetId) => {
    onSelectPreset(nextId);
    const nextPreset = PHOTO_PRESETS[nextId];

    if (nextPreset.requiresWhiteBg) {
      setBgSettings((prev) => ({
        ...prev,
        selectedOptionId: prev.selectedOptionId === 'off-white' ? 'off-white' : 'pure-white',
      }));
    }

    if (sourceImage && segmentation) {
      setTransform(
        computeAutoFrameTransform(
          sourceImage.naturalWidth,
          sourceImage.naturalHeight,
          nextPreset,
          segmentation.face
        )
      );
    }
  };

  const handleCategorySwitch = (cat: PresetCategory) => {
    if (cat === 'uscis') handlePresetSwitch('uscis');
    else if (cat === 'profile') handlePresetSwitch('profile-linkedin');
    else handlePresetSwitch('uk-eu');
  };

  const handleUploadFile = (file: File) => {
    camera.stopCamera();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => processLoadedImage(img, preset);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleDemoClick = () => {
    camera.stopCamera();
    import('../utils/imageEngine').then(({ createDemoPortraitDataUrl }) => {
      const img = new Image();
      img.onload = () => processLoadedImage(img, preset);
      img.src = createDemoPortraitDataUrl();
    });
  };

  useEffect(() => {
    if (!sourceImage) return;
    const timer = window.setTimeout(async () => {
      try {
        const probe = document.createElement('canvas');
        renderPassportCanvas({
          canvas: probe,
          sourceImage,
          width: preset.standardWidth,
          height: preset.standardHeight,
          preset,
          transform,
          bgSettings,
          segmentation,
        });
        const res = await exportUnderMaxBytes(probe, preset.maxFileSizeKB, 'image/jpeg');
        setEstimatedBytes(res.sizeBytes);
      } catch {
        // Ignore probe errors
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [sourceImage, preset, transform, bgSettings, segmentation]);

  const complianceReport = useMemo(
    () =>
      analyzeCompliance({
        sourceImage,
        preset,
        transform,
        bgSettings,
        face: segmentation?.face ?? null,
        estimatedBytes,
      }),
    [sourceImage, preset, transform, bgSettings, segmentation, estimatedBytes]
  );

  useEffect(() => {
    onComplianceSummaryChange?.(complianceReport.score, complianceReport.overallStatus);
  }, [complianceReport.score, complianceReport.overallStatus, onComplianceSummaryChange]);

  const presetsInCategory = Object.values(PHOTO_PRESETS).filter(
    (p) => p.category === preset.category
  );

  const tabs: Array<{
    id: StudioTab;
    label: string;
    icon: LucideIcon;
  }> = [
    { id: 'capture', label: t.studio.tabs.capture, icon: Camera },
    { id: 'background', label: t.studio.tabs.background, icon: Layers },
    { id: 'frame', label: t.studio.tabs.frame, icon: Sliders },
    { id: 'checks', label: t.studio.tabs.checks, icon: CheckCircle2 },
    { id: 'export', label: t.studio.tabs.export, icon: Download },
  ];

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    containerRef: React.RefObject<HTMLDivElement | null>
  ) => {
    const currentIdx = tabs.findIndex((tab) => tab.id === activeTab);
    if (currentIdx === -1) return;

    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = tabs[nextIdx];
      setActiveTab(nextTab.id);
      const btn = containerRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIdx];
      btn?.focus();
      btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 min-h-0 flex-col px-3 pt-2 pb-0 lg:block lg:px-6 lg:py-6 lg:pb-8">
      <input
        ref={hiddenUploadRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadFile(f);
          e.target.value = '';
        }}
      />

      {/* Mobile Compact Single-Row Mode Strip */}
      <div
        role="region"
        aria-label={t.studio.formatLabel}
        tabIndex={0}
        className="scroll-fade-x shrink-0 flex items-center gap-1.5 pb-2 no-scrollbar lg:hidden"
      >
        <button
          type="button"
          onClick={() => handleCategorySwitch('uscis')}
          className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
            preset.category === 'uscis'
              ? 'graphite-active text-[#ededed]'
              : 'border border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6]'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
          <span>{t.studio.categories.uscisShort}</span>
        </button>

        <button
          type="button"
          onClick={() => handleCategorySwitch('profile')}
          className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
            preset.category === 'profile'
              ? 'graphite-active text-[#ededed]'
              : 'border border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6]'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#3b82f6]" />
          <span>{t.studio.categories.profileShort}</span>
        </button>

        <button
          type="button"
          onClick={() => handleCategorySwitch('global-id')}
          className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
            preset.category === 'global-id'
              ? 'graphite-active text-[#ededed]'
              : 'border border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6]'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#a855f7]" />
          <span>{t.studio.categories.globalId}</span>
        </button>

        {preset.category === 'uscis' && onSelectFormCode && (
          <div className="flex shrink-0 items-center gap-1.5 pl-1 border-l border-[#ededed]/10">
            {USCIS_FORMS.map((form) => (
              <button
                key={form.code}
                type="button"
                onClick={() => onSelectFormCode(form.code)}
                className={`h-8 shrink-0 rounded-lg px-2.5 font-mono text-xs font-medium transition-colors duration-150 ease-unslop ${
                  form.code === activeFormCode
                    ? 'graphite-active text-[#ededed]'
                    : 'border border-[#ededed]/8 bg-[#19191b] text-[#a1a1a6]'
                }`}
              >
                {form.code}
              </button>
            ))}
          </div>
        )}

        {presetsInCategory.length > 1 && (
          <div className="flex shrink-0 items-center gap-1.5 pl-1 border-l border-[#ededed]/10">
            {presetsInCategory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePresetSwitch(item.id)}
                className={`h-8 shrink-0 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
                  item.id === preset.id
                    ? 'graphite-active text-[#ededed]'
                    : 'border border-[#ededed]/8 bg-[#19191b] text-[#a1a1a6]'
                }`}
              >
                {t.studio.presets[item.id].shortLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Preset & Mode Bar */}
      <div className="hidden lg:flex studio-card rounded-xl p-4 flex-row items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-lg font-medium text-[#ededed]">{presetCopy.name}</h1>
            <span className="font-mono text-xs tabular-nums text-[#85858b]">
              {preset.printSizeLabel}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#a1a1a6]">{presetCopy.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategorySwitch('uscis')}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
              preset.category === 'uscis'
                ? 'graphite-active text-[#ededed]'
                : 'border border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
            <span>{t.studio.categories.uscis}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCategorySwitch('profile')}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
              preset.category === 'profile'
                ? 'graphite-active text-[#ededed]'
                : 'border border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#3b82f6]" />
            <span>{t.studio.categories.profile}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCategorySwitch('global-id')}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
              preset.category === 'global-id'
                ? 'graphite-active text-[#ededed]'
                : 'border border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#a855f7]" />
            <span>{t.studio.categories.globalId}</span>
          </button>
        </div>
      </div>

      {preset.category === 'uscis' && onSelectFormCode && (
        <div className="hidden lg:flex mt-3 flex-wrap items-center gap-2">
          <span className="text-xs text-[#85858b]">{t.studio.uscisFormLabel}</span>
          {USCIS_FORMS.map((form) => (
            <button
              key={form.code}
              type="button"
              onClick={() => onSelectFormCode(form.code)}
              className={`h-8 rounded-md px-3 font-mono text-xs font-medium transition-colors duration-150 ease-unslop ${
                form.code === activeFormCode
                  ? 'graphite-active text-[#ededed]'
                  : 'border border-[#ededed]/8 bg-[#19191b] text-[#a1a1a6] hover:text-[#ededed]'
              }`}
            >
              {form.code}
            </button>
          ))}
        </div>
      )}

      {presetsInCategory.length > 1 && (
        <div className="hidden lg:flex mt-3 flex-wrap items-center gap-2">
          <span className="text-xs text-[#85858b]">{t.studio.formatLabel}</span>
          {presetsInCategory.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePresetSwitch(item.id)}
              className={`h-8 rounded-md px-3 text-xs font-medium transition-colors duration-150 ease-unslop ${
                item.id === preset.id
                  ? 'graphite-active text-[#ededed]'
                  : 'border border-[#ededed]/8 bg-[#19191b] text-[#a1a1a6] hover:text-[#ededed]'
              }`}
            >
              {t.studio.presets[item.id].shortLabel}
            </button>
          ))}
        </div>
      )}

      {/* Main App Shell: Pinned Stage + Scrollable Options */}
      <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden lg:mt-4 lg:grid lg:grid-cols-12 lg:gap-4 lg:overflow-visible">
        <div className="shrink-0 lg:col-span-7">
          <div className="studio-card rounded-xl p-2 sm:p-4 lg:p-6">
            <StudioCanvas
              sourceImage={sourceImage}
              preset={preset}
              transform={transform}
              bgSettings={bgSettings}
              segmentation={segmentation}
              isSegmenting={isSegmenting}
              camera={camera}
              onTriggerUpload={() => hiddenUploadRef.current?.click()}
              onTryDemo={handleDemoClick}
              onChangeTransform={setTransform}
              onAutoFrame={() => {
                if (!sourceImage) return;
                setTransform(
                  computeAutoFrameTransform(
                    sourceImage.naturalWidth,
                    sourceImage.naturalHeight,
                    preset,
                    segmentation?.face ?? null
                  )
                );
                setToastMessage(t.studio.toastAutoFramed);
              }}
              onResetTransform={() => {
                setTransform(DEFAULT_TRANSFORM);
                setToastMessage(t.studio.toastFramingReset);
              }}
            />

            {!camera.cameraActive && sourceImage && (
              <div className="hidden lg:flex mt-4 flex-wrap items-center justify-between gap-2 border-t border-[#ededed]/8 pt-3 text-xs text-[#85858b]">
                <span>{t.canvas.dragHint}</span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => camera.startCamera()}
                    className="font-medium text-[#ededed] hover:underline"
                  >
                    {t.canvas.retakeCamera}
                  </button>
                  <button
                    type="button"
                    onClick={() => hiddenUploadRef.current?.click()}
                    className="font-medium text-[#ededed] hover:underline"
                  >
                    {t.canvas.replacePhoto}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden lg:col-span-5 lg:block lg:overflow-visible lg:space-y-4">
          <div
            ref={desktopTablistRef}
            role="tablist"
            aria-label="Studio tools"
            onKeyDown={(e) => handleTabKeyDown(e, desktopTablistRef)}
            className="hidden lg:grid grid-cols-5 gap-1 rounded-xl border border-[#ededed]/8 bg-[#0f0f10] p-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`studio-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  className={`studio-tab flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors duration-150 ease-unslop ${
                    active
                      ? 'graphite-active text-[#ededed]'
                      : 'text-[#a1a1a6] hover:text-[#ededed]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-labelledby={`studio-tab-${activeTab}`}
            data-testid="studio-options-scroll"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain studio-card rounded-xl p-3.5 lg:flex-none lg:overflow-visible lg:p-5"
          >
            <div key={activeTab} className="animate-panel-in">
            {activeTab === 'capture' && (
              <CameraCapture
                camera={camera}
                onUploadFile={handleUploadFile}
                onTryDemo={handleDemoClick}
              />
            )}

            {activeTab === 'background' && (
              <BackgroundControls
                preset={preset}
                bgSettings={bgSettings}
                engineType={segmentation?.engine ?? null}
                onChangeBg={setBgSettings}
              />
            )}

            {activeTab === 'frame' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#ededed]/8 bg-[#141415] px-3.5 py-2.5 text-xs text-[#a1a1a6]">
                  {t.frame.notice}
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#a1a1a6]">{t.frame.rotation}</span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        {transform.rotation}°
                      </span>
                    </div>
                    <StudioSlider
                      min={-10}
                      max={10}
                      step={0.5}
                      value={transform.rotation}
                      onChange={(val) => setTransform((p) => ({ ...p, rotation: val }))}
                      ariaLabel={t.frame.rotation}
                      ariaValueText={`${transform.rotation}°`}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#a1a1a6]">
                        {t.frame.exposure} {preset.category === 'uscis' ? t.frame.naturalRange : ''}
                      </span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        {transform.brightness > 0
                          ? `+${transform.brightness}`
                          : transform.brightness}
                      </span>
                    </div>
                    <StudioSlider
                      min={preset.category === 'uscis' ? -12 : -20}
                      max={preset.category === 'uscis' ? 12 : 20}
                      step={1}
                      value={transform.brightness}
                      onChange={(val) => setTransform((p) => ({ ...p, brightness: val }))}
                      ariaLabel={t.frame.exposure}
                      ariaValueText={`${transform.brightness}`}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#a1a1a6]">{t.frame.contrast}</span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        {transform.contrast > 0 ? `+${transform.contrast}` : transform.contrast}
                      </span>
                    </div>
                    <StudioSlider
                      min={preset.category === 'uscis' ? -10 : -20}
                      max={preset.category === 'uscis' ? 10 : 20}
                      step={1}
                      value={transform.contrast}
                      onChange={(val) => setTransform((p) => ({ ...p, contrast: val }))}
                      ariaLabel={t.frame.contrast}
                      ariaValueText={`${transform.contrast}`}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#a1a1a6]">{t.frame.whiteBalance}</span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        {transform.warmth > 0 ? `+${transform.warmth}` : transform.warmth}
                      </span>
                    </div>
                    <StudioSlider
                      min={preset.category === 'uscis' ? -8 : -15}
                      max={preset.category === 'uscis' ? 8 : 15}
                      step={1}
                      value={transform.warmth}
                      onChange={(val) => setTransform((p) => ({ ...p, warmth: val }))}
                      ariaLabel={t.frame.whiteBalance}
                      ariaValueText={`${transform.warmth}`}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (!sourceImage) return;
                      setTransform(
                        computeAutoFrameTransform(
                          sourceImage.naturalWidth,
                          sourceImage.naturalHeight,
                          preset,
                          segmentation?.face ?? null
                        )
                      );
                      setToastMessage(t.studio.toastAutoFramed);
                    }}
                    disabled={!sourceImage}
                    className="h-11 flex-1 rounded-lg bg-[#ededed] px-4 text-xs font-medium text-[#0f0f10] hover:bg-white disabled:opacity-40 transition-colors duration-150 ease-unslop"
                  >
                    {t.frame.autoCenterHead}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTransform(DEFAULT_TRANSFORM);
                      setToastMessage(t.studio.toastFramingReset);
                    }}
                    className="h-11 rounded-lg border border-[#ededed]/10 bg-[#232325] px-4 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
                  >
                    {t.frame.reset}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'checks' && (
              <CompliancePanel
                preset={preset}
                report={complianceReport}
                manualChecklist={manualChecklist}
                onToggleChecklist={(key) =>
                  setManualChecklist((prev) => ({ ...prev, [key]: !prev[key] }))
                }
              />
            )}

            {activeTab === 'export' && (
              <ExportPanel
                sourceImage={sourceImage}
                preset={preset}
                transform={transform}
                bgSettings={bgSettings}
                segmentation={segmentation}
                estimatedKB={complianceReport.estimatedKB}
                uscisFormCode={activeFormCode}
                onNotify={(msg) => setToastMessage(msg)}
              />
            )}
            </div>
          </div>

          <div className="hidden lg:flex studio-card items-center justify-between gap-3 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2.5 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  complianceReport.overallStatus === 'ready'
                    ? 'bg-[#4cc38a]'
                    : complianceReport.overallStatus === 'review'
                    ? 'bg-[#ededed]'
                    : 'bg-[#85858b]'
                }`}
              />
              <span className="font-mono tabular-nums text-[#ededed]">
                {t.checks.complianceLabel} {complianceReport.score}%
              </span>
              {complianceReport.headHeightPct !== null && (
                <span className="font-mono tabular-nums text-[#85858b]">
                  · {t.checks.headLabel} {Math.round(complianceReport.headHeightPct * 100)}%
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ededed] px-3.5 text-xs font-medium text-[#0f0f10] hover:bg-white transition-colors duration-150 ease-unslop"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.checks.exportBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom App Navigation Bar */}
      <nav
        aria-label="Studio tools"
        className="shrink-0 -mx-3 mt-2 border-t border-[#ededed]/10 bg-[#0f0f10] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div
          ref={mobileTablistRef}
          role="tablist"
          aria-label="Studio tools"
          onKeyDown={(e) => handleTabKeyDown(e, mobileTablistRef)}
          className="grid grid-cols-5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                className={`studio-mobile-tab flex h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 ease-unslop ${
                  active ? 'text-[#ededed]' : 'text-[#85858b]'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <StudioToast
        message={toastMessage}
        suppressed={camera.cameraActive}
        regionLabel={t.studio.notificationsLabel}
        dismissLabel={t.studio.dismissLabel}
        onDismiss={() => setToastMessage(null)}
      />
    </div>
  );
};
