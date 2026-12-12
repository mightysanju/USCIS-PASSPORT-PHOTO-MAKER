import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ComplianceRing } from '../components/ComplianceRing';
import { LanguageToggle } from '../components/LanguageToggle';
import { PhotoStudio } from '../components/PhotoStudio';
import { UscisFormCode } from '../config/uscisForms';
import { useLanguage } from '../i18n/LanguageContext';
import { PresetId } from '../types/photo';
import { createDemoPortraitDataUrl } from '../utils/imageEngine';

interface StudioPageProps {
  initialPresetId: PresetId;
  initialFormCode: UscisFormCode;
  autoDemo: boolean;
  autoCamera: boolean;
  onNavigateHome: () => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({
  initialPresetId,
  initialFormCode,
  autoDemo,
  autoCamera,
  onNavigateHome,
}) => {
  const { t } = useLanguage();
  const [activePresetId, setActivePresetId] = useState<PresetId>(initialPresetId);
  const [activeFormCode, setActiveFormCode] = useState<UscisFormCode>(initialFormCode);
  const [externalSourceImage, setExternalSourceImage] = useState<HTMLImageElement | null>(null);
  const [cameraAutoStartSignal, setCameraAutoStartSignal] = useState(autoCamera ? 1 : 0);
  const [openExportSignal, setOpenExportSignal] = useState(0);
  const [complianceScore, setComplianceScore] = useState(0);
  const [complianceStatus, setComplianceStatus] = useState<'ready' | 'review' | 'action-needed'>(
    'action-needed'
  );

  useEffect(() => {
    document.title = `${t.studio.titlePrefix} · ${t.studio.presets[activePresetId].shortLabel} — ${t.common.brand}`;
  }, [activePresetId, t]);

  useEffect(() => {
    setActivePresetId(initialPresetId);
  }, [initialPresetId]);

  useEffect(() => {
    setActiveFormCode(initialFormCode);
  }, [initialFormCode]);

  useEffect(() => {
    if (autoDemo) {
      const img = new Image();
      img.onload = () => setExternalSourceImage(img);
      img.src = createDemoPortraitDataUrl();
    }
  }, [autoDemo]);

  useEffect(() => {
    if (autoCamera) {
      setCameraAutoStartSignal((n) => n + 1);
    }
  }, [autoCamera]);

  return (
    <div className="theme-studio h-[100dvh] flex flex-col overflow-hidden lg:h-auto lg:min-h-screen lg:block lg:overflow-x-hidden">
      {/* Studio Top Bar (48px mobile / 56px desktop) */}
      <header className="studio-deep shrink-0 sticky top-0 z-40 border-b">
        <div className="mx-auto flex h-12 lg:h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex h-8 lg:h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#ededed]/10 bg-[#19191b] px-2.5 lg:px-3 text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 ease-unslop"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.common.home}</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#ededed] truncate">
              <span style={{ viewTransitionName: 'brand-mark' }} className="inline-flex">
                <BrandMark className="h-4 w-4 shrink-0 text-[#ededed]" />
              </span>
              <span>{t.common.brand}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <ComplianceRing
                value={complianceScore}
                status={complianceStatus}
                size={22}
                thickness={3}
                label={t.checks.complianceLabel}
              />
              <span className="font-mono text-xs tabular-nums text-[#85858b]">
                <span className="hidden md:inline">
                  {activePresetId === 'uscis'
                    ? `${activeFormCode} · `
                    : `${t.studio.presets[activePresetId].shortLabel} · `}
                </span>
                {complianceScore}%
              </span>
            </div>

            <LanguageToggle variant="studio" />

            <button
              type="button"
              onClick={() => setOpenExportSignal((n) => n + 1)}
              aria-label={t.common.download}
              className="inline-flex h-8 lg:h-9 items-center gap-1.5 rounded-lg bg-[#ededed] px-2.5 lg:px-3.5 text-xs font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden xs:inline sm:inline">{t.common.download}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="app-main" tabIndex={-1} className="flex-1 min-h-0 flex flex-col overflow-hidden focus:outline-none lg:block lg:overflow-visible">
        <PhotoStudio
          activePresetId={activePresetId}
          onSelectPreset={setActivePresetId}
          activeFormCode={activeFormCode}
          onSelectFormCode={setActiveFormCode}
          externalSourceImage={externalSourceImage}
          cameraAutoStartSignal={cameraAutoStartSignal}
          onComplianceSummaryChange={(score, status) => {
            setComplianceScore(score);
            setComplianceStatus(status);
          }}
          openExportSignal={openExportSignal}
        />
      </main>
    </div>
  );
};
