import React from 'react';
import { AlertCircle, Check, Info, X } from 'lucide-react';
import { ComplianceReport, ManualChecklistState, PhotoPreset } from '../types/photo';

interface CompliancePanelProps {
  preset: PhotoPreset;
  report: ComplianceReport;
  manualChecklist: ManualChecklistState;
  onToggleChecklist: (key: keyof ManualChecklistState) => void;
}

export const CompliancePanel: React.FC<CompliancePanelProps> = ({
  preset,
  report,
  manualChecklist,
  onToggleChecklist,
}) => {
  const statusLabel =
    report.overallStatus === 'ready'
      ? 'Portal ready'
      : report.overallStatus === 'review'
      ? 'Adjustment recommended'
      : 'Action needed';

  const statusColor =
    report.overallStatus === 'ready'
      ? 'text-[#4cc38a]'
      : report.overallStatus === 'review'
      ? 'text-[#ededed]'
      : 'text-[#e5484d]';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#ededed]/8 bg-[#141415] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-[#ededed]">
            {preset.shortLabel} verification
          </span>
          <span className={`font-mono text-xs font-medium ${statusColor}`}>{statusLabel}</span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#232325]">
            <div
              className="h-full rounded-full bg-[#4cc38a] transition-[width] duration-300 ease-unslop"
              style={{ width: `${report.score}%` }}
            />
          </div>
          <span className="font-mono text-sm font-medium tabular-nums text-[#ededed]">
            {report.score}%
          </span>
        </div>
      </div>

      <div className="divide-y divide-[#ededed]/8 rounded-xl border border-[#ededed]/8 bg-[#141415] overflow-hidden">
        {report.checks.map((item) => {
          const Icon =
            item.status === 'pass'
              ? Check
              : item.status === 'warn'
              ? AlertCircle
              : item.status === 'fail'
              ? X
              : Info;
          const iconColor =
            item.status === 'pass'
              ? 'text-[#4cc38a]'
              : item.status === 'warn'
              ? 'text-[#ededed]'
              : item.status === 'fail'
              ? 'text-[#e5484d]'
              : 'text-[#85858b]';

          return (
            <div key={item.id} className="flex items-start gap-2.5 px-3.5 py-2.5">
              <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center ${iconColor}`}>
                <Icon className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-[#ededed]">{item.label}</div>
                <div className="text-xs text-[#85858b]">{item.detail}</div>
              </div>
            </div>
          );
        })}
      </div>

      {preset.category !== 'profile' && (
        <div className="rounded-xl border border-[#ededed]/8 bg-[#141415] p-3.5 space-y-2.5">
          <div className="text-xs font-medium text-[#ededed]">
            Pose and appearance self-check (travel.state.gov)
          </div>
          {[
            {
              key: 'noGlasses' as const,
              label: 'Eyeglasses removed (no glare or frames)',
            },
            {
              key: 'neutralExpression' as const,
              label: 'Neutral expression, both eyes open, facing camera directly',
            },
            {
              key: 'recentSixMonths' as const,
              label: 'Taken within the last 6 months and not digitally retouched',
            },
            {
              key: 'noHatsOrUniforms' as const,
              label: 'Daily attire (no hats, headphones, camouflage, or uniforms)',
            },
          ].map((chk) => (
            <label
              key={chk.key}
              className="flex cursor-pointer items-start gap-2.5 text-xs text-[#a1a1a6] select-none"
            >
              <input
                type="checkbox"
                checked={manualChecklist[chk.key]}
                onChange={() => onToggleChecklist(chk.key)}
                className="mt-0.5 h-4 w-4 rounded border-[#ededed]/20 bg-[#232325] text-[#3b82f6]"
              />
              <span className={manualChecklist[chk.key] ? 'text-[#ededed]' : 'text-[#a1a1a6]'}>
                {chk.label}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};
