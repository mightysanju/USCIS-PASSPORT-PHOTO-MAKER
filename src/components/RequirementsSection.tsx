import React from 'react';
import { Check, ExternalLink, X } from 'lucide-react';

const SPECS = [
  { label: 'Aspect ratio and print size', value: '1:1 square · 2 × 2 in (51 × 51 mm)' },
  { label: 'Digital dimensions', value: '600 × 600 px to 1200 × 1200 px' },
  { label: 'Format and color space', value: 'JPEG (.jpg) · 24-bit sRGB' },
  { label: 'Maximum file size', value: '240 KB or less (compression ≤ 20:1)' },
  { label: 'Head height (chin to top)', value: '50% – 69% of height (25 – 35 mm)' },
  { label: 'Eye height from bottom', value: '56% – 69% of height (28 – 35 mm)' },
  { label: 'Background', value: 'Plain white or off-white, no shadows' },
  { label: 'Recency and pose', value: 'Taken within 6 months · neutral face' },
];

const DO_ITEMS = [
  'Face the camera directly with full face and hairline visible',
  'Stand slightly away from a wall under even light to prevent shadows',
  'Wear normal daily clothing with no uniforms or camouflage',
  'Remove eyeglasses completely before capturing your portrait',
];

const DONT_ITEMS = [
  'Do not apply skin smoothing, beauty filters, or non-uniform stretching',
  'Do not wear hats or head coverings except for daily religious or medical wear',
  'Do not wear headphones, wireless earbuds, or hands-free devices',
  'Do not submit photos with wall corners, patterns, or glare on the face',
];

export const RequirementsSection: React.FC = () => {
  return (
    <section id="requirements" className="border-t border-[#1f1b16]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-medium tracking-tight text-[#1f1b16] sm:text-3xl">
              Official USCIS and US Department of State requirements
            </h2>
            <p className="max-w-2xl text-base text-[#5e554a]">
              ClearPass Studio enforces the exact technical specifications published by the U.S.
              Department of State for digital visa uploads and 2×2 inch prints.
            </p>
          </div>

          <a
            href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#1f1b16]/12 bg-[#fdfbf7] px-4 text-sm font-medium text-[#1e40af] hover:bg-[#efe9df] transition-colors duration-150 ease-unslop"
          >
            <span>Source on travel.state.gov</span>
            <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </div>

        {/* Spec Grid */}
        <div className="warm-card rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1f1b16]/8">
            {SPECS.map((spec, idx) => (
              <div
                key={spec.label}
                className={`p-5 ${idx >= 4 ? 'sm:border-t sm:border-[#1f1b16]/8' : ''}`}
              >
                <div className="text-xs text-[#7b7266]">{spec.label}</div>
                <div className="mt-1.5 font-mono text-sm font-medium tabular-nums text-[#1f1b16]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pass vs Reject Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="warm-card rounded-2xl p-6">
            <h3 className="text-lg font-medium text-[#1f1b16]">What passes inspection</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#5e554a]">
              {DO_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[#16a34a]">
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="warm-card rounded-2xl p-6">
            <h3 className="text-lg font-medium text-[#1f1b16]">Common rejection reasons</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#5e554a]">
              {DONT_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[#dc2626]">
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
