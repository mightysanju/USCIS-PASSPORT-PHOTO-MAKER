import React from 'react';

interface ComplianceRingProps {
  value: number;
  status: 'ready' | 'review' | 'action-needed';
  size?: number;
  thickness?: number;
  showValue?: boolean;
  label: string;
}

export const ComplianceRing: React.FC<ComplianceRingProps> = ({
  value,
  status,
  size = 56,
  thickness = 5,
  showValue = false,
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className="progress-ring-wrapper">
      <progress
        className="progress-ring"
        value={clamped}
        max={100}
        aria-label={label}
        aria-valuetext={`${clamped}%`}
        data-status={status}
        style={
          {
            '--ring-value': clamped,
            '--size': `${size}px`,
            '--thickness': `${thickness}px`,
          } as React.CSSProperties
        }
      />
      {showValue && (
        <div
          className="progress-ring-content font-mono text-xs font-medium tabular-nums text-[#ededed]"
          aria-hidden="true"
        >
          {clamped}%
        </div>
      )}
    </div>
  );
};
