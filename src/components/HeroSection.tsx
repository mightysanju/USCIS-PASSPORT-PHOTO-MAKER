import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  onOpenStudio: (query?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenStudio }) => {
  return (
    <section className="pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl font-medium tracking-[-0.025em] text-[#1f1b16] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              USCIS and US passport photos from your phone or laptop
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-[#5e554a]">
              Frame your portrait to official travel.state.gov proportions without stretching,
              replace uneven wall backgrounds with plain white, and export a JPEG under 240 KB on
              your own device.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenStudio()}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-6 text-sm font-medium text-white hover:bg-[#1e40af] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                <span>Open Photo Studio</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => onOpenStudio('demo=1')}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-[#1f1b16]/12 bg-[#fdfbf7] px-5 text-sm font-medium text-[#1f1b16] hover:bg-[#efe9df] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                Try with demo portrait
              </button>
            </div>
          </div>

          {/* Right Product Moment: 2x2 in Passport Calibration Proof */}
          <div className="lg:col-span-6">
            <div className="warm-card rounded-2xl p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-[#1f1b16]/10">
                <span className="text-sm font-medium text-[#1f1b16]">
                  USCIS Digital Calibration Proof
                </span>
                <span className="font-mono text-xs tabular-nums text-[#5e554a]">
                  2 × 2 in · 600 × 600 px
                </span>
              </div>

              {/* Calibrated 2x2 Photographic Frame */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-7 flex justify-center">
                  <div className="relative aspect-square w-full max-w-[260px] rounded-xl border border-[#1f1b16]/15 bg-white p-3 shadow-sm">
                    {/* Corner crop marks */}
                    <span className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-[#1f1b16]/40" />
                    <span className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-[#1f1b16]/40" />
                    <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-[#1f1b16]/40" />
                    <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-[#1f1b16]/40" />

                    {/* Calibrated Subject Schematic on Pure White (#FFFFFF) */}
                    <svg
                      viewBox="0 0 200 200"
                      className="h-full w-full"
                      role="img"
                      aria-label="Calibrated 2 by 2 inch passport photo showing 50 to 69 percent head height and 56 to 69 percent eye height"
                    >
                      <rect width="200" height="200" fill="#ffffff" />

                      {/* Eye zone band (56-69% from bottom = 31-44% from top -> y=62..88) */}
                      <rect x="0" y="62" width="200" height="26" fill="rgba(29, 78, 216, 0.06)" />
                      <line x1="0" y1="62" x2="200" y2="62" stroke="#1d4ed8" strokeWidth="0.75" strokeDasharray="3 3" />
                      <line x1="0" y1="88" x2="200" y2="88" stroke="#1d4ed8" strokeWidth="0.75" strokeDasharray="3 3" />

                      {/* Shoulders & Shirt */}
                      <path
                        d="M36 200 C42 158 68 148 100 148 C132 148 158 158 164 200 Z"
                        fill="#1e293b"
                      />
                      <path d="M84 148 L100 166 L116 148 Z" fill="#f1f5f9" />

                      {/* Neck */}
                      <rect x="86" y="124" width="28" height="28" rx="10" fill="#d6a182" />

                      {/* Head / Hair */}
                      <ellipse cx="100" cy="70" rx="34" ry="42" fill="#1c1917" />
                      <path
                        d="M68 78 C68 44 132 44 132 78 C132 114 116 134 100 134 C84 134 68 114 68 78 Z"
                        fill="#e4b395"
                      />
                      {/* Hairline */}
                      <path
                        d="M68 72 C70 38 130 38 132 72 C122 54 106 50 98 52 C84 54 74 60 68 72 Z"
                        fill="#1c1917"
                      />

                      {/* Eyes centered inside blue band (y=77) */}
                      <circle cx="85" cy="77" r="3" fill="#1c1917" />
                      <circle cx="115" cy="77" r="3" fill="#1c1917" />
                      <path d="M89 109 Q100 112 111 109" stroke="#9d5d4b" strokeWidth="2" fill="none" strokeLinecap="round" />

                      {/* Head height caliper on right (y=28 to y=134 = 53%..60%) */}
                      <line x1="176" y1="28" x2="176" y2="134" stroke="#16a34a" strokeWidth="1.25" />
                      <line x1="170" y1="28" x2="182" y2="28" stroke="#16a34a" strokeWidth="1.25" />
                      <line x1="170" y1="134" x2="182" y2="134" stroke="#16a34a" strokeWidth="1.25" />
                    </svg>
                  </div>
                </div>

                {/* Measured Callouts */}
                <div className="sm:col-span-5 space-y-3 text-sm">
                  <div className="warm-raised rounded-xl p-3">
                    <div className="text-xs text-[#7b7266]">Head height</div>
                    <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#1f1b16]">
                      50–69% of frame
                    </div>
                  </div>
                  <div className="warm-raised rounded-xl p-3">
                    <div className="text-xs text-[#7b7266]">Eye line from bottom</div>
                    <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#1f1b16]">
                      56–69% of height
                    </div>
                  </div>
                  <div className="warm-raised rounded-xl p-3">
                    <div className="text-xs text-[#7b7266]">Output file</div>
                    <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#16a34a]">
                      JPEG · 184 KB / ≤ 240 KB
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#1f1b16]/10 text-xs text-[#5e554a]">
                <span>Processed locally in your browser</span>
                <span className="font-mono tabular-nums">sRGB · Pure White #FFFFFF</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
