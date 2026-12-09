import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'What are the official USCIS and US Visa digital photo size requirements?',
    a: 'Per travel.state.gov, a US visa or passport digital photo must be a 1:1 square JPEG in 24-bit sRGB color between 600×600 and 1200×1200 pixels, with a file size of 240 KB or less. Head height must measure 50% to 69% of the total image height, and eye height must be 56% to 69% from the bottom.',
  },
  {
    q: 'Does changing the background distort my face or violate USCIS rules?',
    a: 'ClearPass Studio uses uniform 1:1 scaling so your facial proportions are never stretched or distorted, and isolates only background pixels to replace cluttered walls or shadows with plain white (#FFFFFF). Official guidelines still prohibit digital retouching of your facial features or skin.',
  },
  {
    q: 'Are my photos uploaded to a server?',
    a: 'No. All camera capture, background segmentation, cropping, and JPEG compression run locally inside your browser. Your photos never leave your phone or computer.',
  },
  {
    q: 'Can I wear eyeglasses in a US passport or USCIS visa photo?',
    a: 'No. Eyeglasses are not permitted in US passport or visa photos except in rare, medically documented cases accompanied by a signed statement from a medical professional.',
  },
  {
    q: 'How do I print my 2×2 inch passport photo at a pharmacy or at home?',
    a: 'Click Download 4×6 Printable Sheet in the Download tab. ClearPass Studio generates an 1800×1200 pixel (300 DPI) 4×6 inch JPEG containing six 2×2 inch photos with cut marks that you can print at any pharmacy photo kiosk.',
  },
  {
    q: 'Can I also make LinkedIn or professional profile pictures here?',
    a: 'Yes. Switch the preset selector from USCIS / US Visa to Pro Profile Pic to access LinkedIn, Resume (4:5), and Social Avatar sizes with studio colors, portrait blur, or transparent PNG export.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-[#1f1b16]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-8 space-y-2">
          <h2 className="text-2xl font-medium tracking-tight text-[#1f1b16] sm:text-3xl">
            Frequently asked questions
          </h2>
          <p className="text-base text-[#5e554a]">
            Direct answers aligned with US Department of State photo guidelines.
          </p>
        </div>

        <div className="warm-card rounded-2xl divide-y divide-[#1f1b16]/8 overflow-hidden">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#efe9df]/50 transition-colors duration-150 ease-unslop"
                >
                  <span className="text-sm sm:text-base font-medium text-[#1f1b16]">
                    {item.q}
                  </span>
                  <ChevronDown
                    strokeWidth={1.5}
                    className={`h-4 w-4 shrink-0 text-[#7b7266] transition-transform duration-150 ease-unslop ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-relaxed text-[#5e554a]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
