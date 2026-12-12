import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { BACKGROUND_OPTIONS } from '../config/presets';
import { useLanguage } from '../i18n/LanguageContext';
import { BackgroundSettings, PhotoPreset } from '../types/photo';
import { StudioSlider } from './StudioSlider';

interface BackgroundControlsProps {
  preset: PhotoPreset;
  bgSettings: BackgroundSettings;
  engineType: 'mediapipe' | 'fallback' | null;
  onChangeBg: (updater: (prev: BackgroundSettings) => BackgroundSettings) => void;
}

export const BackgroundControls: React.FC<BackgroundControlsProps> = ({
  preset,
  bgSettings,
  engineType,
  onChangeBg,
}) => {
  const { t } = useLanguage();
  const uscisOptions = BACKGROUND_OPTIONS.filter((b) => b.category === 'uscis');
  const studioOptions = BACKGROUND_OPTIONS.filter(
    (b) => b.category === 'studio' && (b.type !== 'transparent' || preset.supportsTransparentExport)
  );

  const selectedOpt = BACKGROUND_OPTIONS.find((b) => b.id === bgSettings.selectedOptionId);
  const showUscisWarning =
    preset.requiresWhiteBg && bgSettings.enabled && selectedOpt && !selectedOpt.uscisCompliant;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-[#ededed]/8 bg-[#141415] p-3">
        <div>
          <div className="text-sm font-medium text-[#ededed]">{t.background.title}</div>
          <div className="text-xs text-[#85858b]">
            {engineType === 'mediapipe'
              ? t.background.engineMediapipe
              : engineType === 'fallback'
              ? t.background.engineFallback
              : t.background.engineDefault}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={bgSettings.enabled}
          onClick={() => onChangeBg((prev) => ({ ...prev, enabled: !prev.enabled }))}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ease-unslop ${
            bgSettings.enabled
              ? 'border-[#4cc38a] bg-[#4cc38a]'
              : 'border-[#ededed]/15 bg-[#232325]'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-[#0f0f10] transition-transform duration-150 ease-unslop ${
              bgSettings.enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {showUscisWarning && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#e5484d]/35 bg-[#e5484d]/10 p-3 text-xs text-[#ededed]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#e5484d]" strokeWidth={1.5} />
          <div>{t.background.uscisWarning}</div>
        </div>
      )}

      <div className={bgSettings.enabled ? 'space-y-4' : 'pointer-events-none opacity-45 space-y-4'}>
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-[#a1a1a6]">{t.background.uscisCompliant}</span>
            <span className="font-mono text-[#4cc38a]">{t.background.requiredForUsVisa}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {uscisOptions.map((opt) => {
              const active = bgSettings.selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeBg((prev) => ({ ...prev, enabled: true, selectedOptionId: opt.id }))
                  }
                  className={`flex h-11 items-center gap-2.5 rounded-lg border px-3 text-left text-xs font-medium transition-colors duration-150 ease-unslop ${
                    active
                      ? 'border-[#ededed]/40 bg-[#232325] text-[#ededed]'
                      : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
                  }`}
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#141415]/25"
                    style={{ background: opt.color }}
                  >
                    {active && <Check className="h-3.5 w-3.5 text-[#0f0f10]" strokeWidth={2} />}
                  </span>
                  <span>{t.background.options[opt.id] ?? opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-[#a1a1a6]">{t.background.studioBackdrops}</span>
            {preset.requiresWhiteBg && (
              <span className="text-[#85858b]">{t.background.forProfileMode}</span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {studioOptions.map((opt) => {
              const active = bgSettings.selectedOptionId === opt.id;
              const swatchStyle: React.CSSProperties =
                opt.type === 'gradient'
                  ? {
                      background: `linear-gradient(${opt.gradientAngle ?? 145}deg, ${opt.gradientFrom}, ${opt.gradientTo})`,
                    }
                  : opt.type === 'solid'
                  ? { background: opt.color }
                  : {};

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeBg((prev) => ({ ...prev, enabled: true, selectedOptionId: opt.id }))
                  }
                  className={`flex h-11 items-center gap-2 rounded-lg border px-2.5 text-left text-xs font-medium transition-colors duration-150 ease-unslop ${
                    active
                      ? 'border-[#ededed]/40 bg-[#232325] text-[#ededed]'
                      : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
                  }`}
                >
                  <span
                    className={`h-4 w-4 shrink-0 rounded border border-[#ededed]/20 ${
                      opt.type === 'transparent'
                        ? 'checker-bg'
                        : opt.type === 'blur'
                        ? 'bg-[#3f3f46]'
                        : ''
                    }`}
                    style={swatchStyle}
                  />
                  <span className="truncate">{t.background.options[opt.id] ?? opt.label}</span>
                </button>
              );
            })}

            <label
              className={`flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 ease-unslop ${
                bgSettings.selectedOptionId === 'custom'
                  ? 'border-[#ededed]/40 bg-[#232325] text-[#ededed]'
                  : 'border-[#ededed]/8 bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
              }`}
            >
              <input
                type="color"
                value={bgSettings.customColor}
                onChange={(e) =>
                  onChangeBg((prev) => ({
                    ...prev,
                    enabled: true,
                    selectedOptionId: 'custom',
                    customColor: e.target.value,
                  }))
                }
                className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="truncate">{t.background.custom}</span>
            </label>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#ededed]/8 bg-[#141415] p-3">
          <div className="text-xs font-medium text-[#ededed]">{t.background.refinementTitle}</div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#a1a1a6]">
              <span>{t.background.edgeFeather}</span>
              <span className="font-mono tabular-nums text-[#ededed]">
                {bgSettings.feather.toFixed(1)} px
              </span>
            </div>
            <StudioSlider
              min={0}
              max={6}
              step={0.5}
              value={bgSettings.feather}
              onChange={(val) => onChangeBg((prev) => ({ ...prev, feather: val }))}
              ariaLabel={t.background.edgeFeather}
              ariaValueText={`${bgSettings.feather.toFixed(1)} px`}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#a1a1a6]">
              <span>{t.background.cutoutSensitivity}</span>
              <span className="font-mono tabular-nums text-[#ededed]">
                {Math.round(bgSettings.sensitivity * 100)}%
              </span>
            </div>
            <StudioSlider
              min={0.25}
              max={0.8}
              step={0.02}
              value={bgSettings.sensitivity}
              onChange={(val) => onChangeBg((prev) => ({ ...prev, sensitivity: val }))}
              ariaLabel={t.background.cutoutSensitivity}
              ariaValueText={`${Math.round(bgSettings.sensitivity * 100)}%`}
              className="w-full"
            />
          </div>

          {bgSettings.selectedOptionId === 'blur-bokeh' && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-[#a1a1a6]">
                <span>{t.background.bokehStrength}</span>
                <span className="font-mono tabular-nums text-[#ededed]">
                  {bgSettings.blurAmount} px
                </span>
              </div>
              <StudioSlider
                min={6}
                max={28}
                step={1}
                value={bgSettings.blurAmount}
                onChange={(val) => onChangeBg((prev) => ({ ...prev, blurAmount: val }))}
                ariaLabel={t.background.bokehStrength}
                ariaValueText={`${bgSettings.blurAmount} px`}
                className="w-full"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
