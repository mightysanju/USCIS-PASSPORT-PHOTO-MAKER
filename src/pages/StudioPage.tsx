import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { PhotoStudio } from '../components/PhotoStudio';
import { PHOTO_PRESETS } from '../config/presets';
import { PresetId } from '../types/photo';
import { createDemoPortraitDataUrl } from '../utils/imageEngine';

interface StudioPageProps {
  initialPresetId: PresetId;
  autoDemo: boolean;
  autoCamera: boolean;
  onNavigateHome: () => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({
  initialPresetId,
  autoDemo,
  autoCamera,
  onNavigateHome,
}) => {
  const [activePresetId, setActivePresetId] = useState<PresetId>(initialPresetId);
  const [externalSourceImage, setExternalSourceImage] = useState<HTMLImageElement | null>(null);
  const [cameraAutoStartSignal, setCameraAutoStartSignal] = useState(autoCamera ? 1 : 0);
  const [openExportSignal, setOpenExportSignal] = useState(0);
  const [complianceScore, setComplianceScore] = useState(0);

  useEffect(() => {
    document.title = `Photo Studio · ${PHOTO_PRESETS[activePresetId].shortLabel} — ClearPass Studio`;
  }, [activePresetId]);

  useEffect(() => {
    setActivePresetId(initialPresetId);
  }, [initialPresetId]);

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
        <div className="mx-auto flex h-12 lg:h-14 max-w-[1440px] items-center justify-between px-3 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex h-8 lg:h-9 items-center gap-1.5 rounded-lg border border-[#ededed]/10 bg-[#19191b] px-2.5 lg:px-3 text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 ease-unslop"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              <span>Home</span>
            </button>

            <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
              <BrandMark className="h-4 w-4 text-[#ededed]" />
              <span className="hidden sm:inline">ClearPass Studio</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="font-mono text-xs tabular-nums text-[#85858b]">
              <span className="hidden md:inline">{PHOTO_PRESETS[activePresetId].shortLabel} · </span>
              {complianceScore}%
            </span>

            <button
              type="button"
              onClick={() => setOpenExportSignal((n) => n + 1)}
              className="inline-flex h-8 lg:h-9 items-center gap-1.5 rounded-lg bg-[#ededed] px-3 lg:px-3.5 text-xs font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              <span>Download</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 flex flex-col overflow-hidden lg:block lg:overflow-visible">
        <PhotoStudio
          activePresetId={activePresetId}
          onSelectPreset={setActivePresetId}
          externalSourceImage={externalSourceImage}
          cameraAutoStartSignal={cameraAutoStartSignal}
          onComplianceSummaryChange={(score) => setComplianceScore(score)}
          openExportSignal={openExportSignal}
        />
      </main>
    </div>
  );
};
