import React from 'react';

interface StudioSliderProps {
  id?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
  ariaValueText?: string;
  className?: string;
}

export const StudioSlider: React.FC<StudioSliderProps> = ({
  id,
  min,
  max,
  step = 1,
  value,
  onChange,
  ariaLabel,
  ariaValueText,
  className = '',
}) => {
  const span = max - min;
  const rawPct = span > 0 ? ((value - min) / span) * 100 : 0;
  const pct = Math.max(0, Math.min(100, rawPct));

  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={ariaLabel}
      aria-valuetext={ariaValueText}
      style={{ '--slider-progress': `${pct}%` } as React.CSSProperties}
      className={`studio-slider ${className}`.trim()}
    />
  );
};
