import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface HeroSectionProps {
  onOpenStudio: (query?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenStudio }) => {
  const { t } = useLanguage();

  return (
    <section className="pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <h1 className="text-4xl font-medium tracking-[-0.025em] text-[#ededed] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              {t.landing.heroHeadline}
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-[#a1a1a6] animate-fade-up delay-1">
              {t.landing.heroSubhead}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 animate-fade-up delay-2">
              <button
                type="button"
                onClick={() => onOpenStudio()}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#ededed] px-6 text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                <span>{t.landing.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => onOpenStudio('demo=1')}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-[#ededed]/10 bg-[#232325] px-5 text-sm font-medium text-[#ededed] hover:bg-[#2c2c2f] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                {t.landing.heroSecondaryCta}
              </button>
            </div>
          </div>

          {/* Right Product Moment: Pure White 2x2 Calibration Proof inside Neutral Graphite Card */}
          <div className="lg:col-span-6 animate-fade-up delay-1">
            <div className="studio-card graphite-card-hover rounded-2xl p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#ededed]/8">
                <span className="text-sm font-medium text-[#ededed]">{t.landing.proofTitle}</span>
                <span className="font-mono text-xs tabular-nums text-[#85858b] shrink-0">
                  2 × 2 in · 600 × 600 px
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-7 flex justify-center">
                  <div className="relative aspect-square w-full max-w-[260px] rounded-xl border border-[#ededed]/15 bg-white p-3">
                    <span className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-neutral-400/70" />
                    <span className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-neutral-400/70" />
                    <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-neutral-400/70" />
                    <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-neutral-400/70" />

                    <svg
                      viewBox="0 0 200 200"
                      className="h-full w-full"
                      role="img"
                      aria-label={t.landing.proofTitle}
                    >
                      <rect width="200" height="200" fill="#ffffff" />
                      <rect x="0" y="62" width="200" height="26" fill="rgba(37, 99, 235, 0.08)" />
                      <line
                        x1="0"
                        y1="62"
                        x2="200"
                        y2="62"
                        stroke="#2563eb"
                        strokeWidth="0.75"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="0"
                        y1="88"
                        x2="200"
                        y2="88"
                        stroke="#2563eb"
                        strokeWidth="0.75"
                        strokeDasharray="3 3"
                      />
                      <path
                        d="M36 200 C42 158 68 148 100 148 C132 148 158 158 164 200 Z"
                        fill="#1e293b"
                      />
                      <path d="M84 148 L100 166 L116 148 Z" fill="#f1f5f9" />
                      <rect x="86" y="124" width="28" height="28" rx="10" fill="#d6a182" />
                      <ellipse cx="100" cy="70" rx="34" ry="42" fill="#1c1917" />
                      <path
                        d="M68 78 C68 44 132 44 132 78 C132 114 116 134 100 134 C84 134 68 114 68 78 Z"
                        fill="#e4b395"
                      />
                      <path
                        d="M68 72 C70 38 130 38 132 72 C122 54 106 50 98 52 C84 54 74 60 68 72 Z"
                        fill="#1c1917"
                      />
                      <circle cx="85" cy="77" r="3" fill="#1c1917" />
                      <circle cx="115" cy="77" r="3" fill="#1c1917" />
                      <path
                        d="M89 109 Q100 112 111 109"
                        stroke="#9d5d4b"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                      <g className="animate-caliper">
                        <line x1="176" y1="28" x2="176" y2="134" stroke="#16a34a" strokeWidth="1.25" />
                        <line x1="170" y1="28" x2="182" y2="28" stroke="#16a34a" strokeWidth="1.25" />
                        <line x1="170" y1="134" x2="182" y2="134" stroke="#16a34a" strokeWidth="1.25" />
                      </g>
                    </svg>
                  </div>
                </div>

                <div className="sm:col-span-5 space-y-3 text-sm">
                  <div className="studio-raised rounded-xl p-3">
                    <div className="text-xs text-[#85858b]">{t.landing.proofHeadLabel}</div>
                    <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#ededed]">
                      {t.landing.proofHeadVal}
                    </div>
                  </div>
                  <div className="studio-raised rounded-xl p-3">
                    <div className="text-xs text-[#85858b]">{t.landing.proofEyeLabel}</div>
                    <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#ededed]">
                      {t.landing.proofEyeVal}
                    </div>
                  </div>
                  <div className="studio-raised rounded-xl p-3">
                    <div className="text-xs text-[#85858b]">{t.landing.proofOutputLabel}</div>
                    <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#4cc38a]">
                      {t.landing.proofOutputVal}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#ededed]/8 text-xs text-[#85858b]">
                <span>{t.landing.proofFooterLeft}</span>
                <span className="font-mono tabular-nums">{t.landing.proofFooterRight}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
