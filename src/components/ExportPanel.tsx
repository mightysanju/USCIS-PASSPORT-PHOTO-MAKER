import React, { useState } from 'react';
import { Check, Download, FileImage, Grid3X3 } from 'lucide-react';
import { BackgroundSettings, PhotoPreset, TransformState } from '../types/photo';
import { SegmentationOutput } from '../utils/aiSegmentation';
import {
  exportUnderMaxBytes,
  generatePrintSheet,
  renderPassportCanvas,
  resolveBackgroundOption,
} from '../utils/imageEngine';

interface ExportPanelProps {
  sourceImage: HTMLImageElement | null;
  preset: PhotoPreset;
  transform: TransformState;
  bgSettings: BackgroundSettings;
  segmentation: SegmentationOutput | null;
  estimatedKB: number;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  sourceImage,
  preset,
  transform,
  bgSettings,
  segmentation,
  estimatedKB,
}) => {
  const [busyMode, setBusyMode] = useState<string | null>(null);
  const [lastDownloadInfo, setLastDownloadInfo] = useState<string | null>(null);

  const bgOpt = resolveBackgroundOption(bgSettings);
  const isTransparentSelected = bgSettings.enabled && bgOpt.type === 'transparent';

  const handleExport = async (mode: 'standard' | 'hd' | 'sheet' | 'png') => {
    if (!sourceImage) return;
    setBusyMode(mode);

    try {
      const targetW = mode === 'hd' ? preset.hdWidth : preset.standardWidth;
      const targetH = mode === 'hd' ? preset.hdHeight : preset.standardHeight;

      const offscreen = document.createElement('canvas');
      renderPassportCanvas({
        canvas: offscreen,
        sourceImage,
        width: targetW,
        height: targetH,
        preset,
        transform,
        bgSettings,
        segmentation,
      });

      if (mode === 'sheet') {
        const sheetBlob = await generatePrintSheet(offscreen);
        const kb = Math.round(sheetBlob.size / 1024);
        triggerDownload(sheetBlob, `clearpass-${preset.id}-4x6-print-sheet.jpg`);
        setLastDownloadInfo(`Downloaded 4×6 print sheet (1800×1200 px, 6 photos, ${kb} KB)`);
        return;
      }

      if (mode === 'png') {
        const { blob, sizeBytes } = await exportUnderMaxBytes(offscreen, null, 'image/png');
        const kb = Math.round(sizeBytes / 1024);
        triggerDownload(blob, `clearpass-${preset.id}-${targetW}x${targetH}.png`);
        setLastDownloadInfo(`Downloaded ${targetW}×${targetH} px PNG (${kb} KB)`);
        return;
      }

      const { blob, sizeBytes, quality } = await exportUnderMaxBytes(
        offscreen,
        preset.maxFileSizeKB,
        'image/jpeg'
      );
      const kb = Math.round(sizeBytes / 1024);
      triggerDownload(blob, `clearpass-${preset.id}-${targetW}x${targetH}.jpg`);
      setLastDownloadInfo(
        `Downloaded ${targetW}×${targetH} px JPEG (${kb} KB, quality ${Math.round(quality * 100)}%)`
      );
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="divide-y divide-[#ededed]/8 rounded-xl border border-[#ededed]/8 bg-[#141415] text-xs">
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <span className="text-[#a1a1a6]">Output format</span>
          <span className="font-mono text-[#ededed]">
            {isTransparentSelected ? 'PNG (Transparent)' : '24-bit sRGB JPEG'}
          </span>
        </div>
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <span className="text-[#a1a1a6]">Standard / High-res</span>
          <span className="font-mono tabular-nums text-[#ededed]">
            {preset.standardWidth}×{preset.standardHeight} / {preset.hdWidth}×{preset.hdHeight} px
          </span>
        </div>
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <span className="text-[#a1a1a6]">Portal size cap</span>
          <span className="font-mono tabular-nums text-[#4cc38a]">
            {preset.maxFileSizeKB
              ? `≤ ${preset.maxFileSizeKB} KB (est. ${estimatedKB} KB)`
              : `~${estimatedKB} KB`}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          disabled={!sourceImage || busyMode !== null || isTransparentSelected}
          onClick={() => handleExport('standard')}
          className="flex h-12 w-full items-center justify-between rounded-lg bg-[#ededed] px-4 text-left text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] disabled:opacity-40 transition-[background-color,transform] duration-150 ease-unslop"
        >
          <span className="flex items-center gap-2">
            <Download className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>
              {busyMode === 'standard'
                ? 'Optimizing JPEG'
                : preset.id === 'uscis'
                ? 'Download USCIS photo (600×600)'
                : `Download standard (${preset.standardWidth}×${preset.standardHeight})`}
            </span>
          </span>
          <span className="font-mono text-xs tabular-nums text-[#52525b]">
            {preset.maxFileSizeKB ? `≤${preset.maxFileSizeKB} KB` : 'JPEG'}
          </span>
        </button>

        <button
          type="button"
          disabled={!sourceImage || busyMode !== null || isTransparentSelected}
          onClick={() => handleExport('hd')}
          className="flex h-11 w-full items-center justify-between rounded-lg border border-[#ededed]/10 bg-[#232325] px-4 text-left text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] disabled:opacity-40 transition-colors duration-150 ease-unslop"
        >
          <span className="flex items-center gap-2">
            <FileImage className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span>
              {busyMode === 'hd'
                ? 'Rendering high-res'
                : `Download high-res (${preset.hdWidth}×${preset.hdHeight} JPEG)`}
            </span>
          </span>
          <span className="font-mono tabular-nums text-[#a1a1a6]">
            {preset.maxFileSizeKB ? `≤${preset.maxFileSizeKB} KB` : 'HD'}
          </span>
        </button>

        {preset.category !== 'profile' && (
          <button
            type="button"
            disabled={!sourceImage || busyMode !== null}
            onClick={() => handleExport('sheet')}
            className="flex h-11 w-full items-center justify-between rounded-lg border border-[#ededed]/10 bg-[#232325] px-4 text-left text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] disabled:opacity-40 transition-colors duration-150 ease-unslop"
          >
            <span className="flex items-center gap-2">
              <Grid3X3 className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
              <span>
                {busyMode === 'sheet'
                  ? 'Building 4×6 sheet'
                  : 'Download 4×6 print sheet (6 photos)'}
              </span>
            </span>
            <span className="font-mono tabular-nums text-[#a1a1a6]">300 DPI</span>
          </button>
        )}

        {preset.supportsTransparentExport && (
          <button
            type="button"
            disabled={!sourceImage || busyMode !== null}
            onClick={() => handleExport('png')}
            className="flex h-11 w-full items-center justify-between rounded-lg border border-[#ededed]/10 bg-[#232325] px-4 text-left text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] disabled:opacity-40 transition-colors duration-150 ease-unslop"
          >
            <span className="flex items-center gap-2">
              <FileImage className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
              <span>
                {busyMode === 'png'
                  ? 'Exporting PNG'
                  : isTransparentSelected
                  ? 'Download transparent PNG'
                  : 'Download lossless PNG'}
              </span>
            </span>
            <span className="font-mono text-[#a1a1a6]">PNG</span>
          </button>
        )}
      </div>

      {lastDownloadInfo && (
        <div className="flex items-center gap-2 rounded-lg border border-[#4cc38a]/35 bg-[#4cc38a]/10 px-3 py-2 text-xs text-[#ededed]">
          <Check className="h-4 w-4 shrink-0 text-[#4cc38a]" strokeWidth={1.5} />
          <span>{lastDownloadInfo}</span>
        </div>
      )}
    </div>
  );
};
