import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HowItWorksSectionProps {
  onOpenStudio: (query?: string) => void;
}

const STEPS = [
  {
    step: '01',
    title: 'Capture on phone or laptop',
    desc: 'Open your live front or rear camera with the USCIS alignment guide, or upload an existing portrait.',
  },
  {
    step: '02',
    title: 'Auto-frame and whiten background',
    desc: 'On-device segmentation isolates your silhouette without altering facial proportions and sets a plain white backdrop.',
  },
  {
    step: '03',
    title: 'Download JPEG or 4×6 print sheet',
    desc: 'Export a 600×600 or 1200×1200 sRGB JPEG capped at 240 KB, or a 300 DPI sheet with six 2×2 inch prints.',
  },
];

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ onOpenStudio }) => {
  return (
    <section id="how-it-works" className="border-t border-[#1f1b16]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-medium tracking-tight text-[#1f1b16] sm:text-3xl">
            How ClearPass Studio works
          </h2>
          <p className="text-base text-[#5e554a]">
            Three steps from any room to a compliant USCIS upload or clean professional headshot.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((item) => (
            <article key={item.step} className="warm-card rounded-2xl p-6">
              <div className="font-mono text-xs font-medium tabular-nums text-[#7b7266]">
                Step {item.step}
              </div>
              <h3 className="mt-3 text-lg font-medium text-[#1f1b16]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5e554a]">{item.desc}</p>
            </article>
          ))}
        </div>

        {/* Dedicated Mode Switcher Strip (USCIS vs Profile Pic) */}
        <div className="warm-raised rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-lg font-medium text-[#1f1b16]">
              Also built for LinkedIn, resumes, and global IDs
            </h3>
            <p className="text-sm text-[#5e554a]">
              USCIS 2×2 is active by default. Inside the Studio you can switch to Pro Profile Pic
              (LinkedIn 1:1, Resume 4:5, Social Avatar, transparent PNG) or UK, EU, India, and
              Canada passport sizes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1f1b16] px-5 text-sm font-medium text-[#fdfbf7] hover:bg-[#352f27] transition-colors duration-150 ease-unslop"
            >
              <span>Start USCIS photo</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('preset=profile-linkedin')}
              className="inline-flex h-11 items-center rounded-lg border border-[#1f1b16]/12 bg-[#fdfbf7] px-5 text-sm font-medium text-[#1f1b16] hover:bg-white transition-colors duration-150 ease-unslop"
            >
              Open Profile Pic mode
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
