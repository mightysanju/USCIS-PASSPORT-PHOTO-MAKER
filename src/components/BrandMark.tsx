import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Flat geometric crop-frame mark in currentColor (zero gradients or glows).
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'h-5 w-5' }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 8V5a1 1 0 0 1 1-1h3" />
      <path d="M16 4h3a1 1 0 0 1 1 1v3" />
      <path d="M20 16v3a1 1 0 0 1-1 1h-3" />
      <path d="M8 20H5a1 1 0 0 1-1-1v-3" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M8 17c.8-2 2.3-3 4-3s3.2 1 4 3" />
    </svg>
  );
};
