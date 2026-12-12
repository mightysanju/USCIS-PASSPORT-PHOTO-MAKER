import React from 'react';
import { AlertCircle, Check, Info, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ComplianceReport, ManualChecklistState, PhotoPreset } from '../types/photo';
import { ComplianceRing } from './ComplianceRing';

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
  const { t } = useLanguage();

  const statusLabel =
    report.overallStatus === 'ready'
      ? t.checks.ready
      : report.overallStatus === 'review'
      ? t.checks.review
      : t.checks.actionNeeded;

  const statusColor =
    report.overallStatus === 'ready'
      ? 'text-[#4cc38a]'
      : report.overallStatus === 'review'
      ? 'text-[#ededed]'
      : 'text-[#e5484d]';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#ededed]/8 bg-[#141415] p-4">
        <div className="flex items-center gap-3.5">
          <ComplianceRing
            value={report.score}
            status={report.overallStatus}
            size={56}
            thickness={5}
            showValue
            label={`${t.studio.presets[preset.id].shortLabel} · ${t.checks.complianceLabel}`}
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="truncate text-sm font-medium text-[#ededed]">
              {t.studio.presets[preset.id].shortLabel} · {t.checks.verificationSuffix}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className={`font-mono text-xs font-medium ${statusColor}`}>{statusLabel}</span>
              <span className="font-mono text-xs tabular-nums text-[#85858b]">
                {report.checks.filter((c) => c.status === 'pass').length}/{report.checks.length}
              </span>
            </div>
          </div>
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
          <div className="text-xs font-medium text-[#ededed]">{t.checks.checklistTitle}</div>
          {[
            { key: 'noGlasses' as const, label: t.checks.checklistItems.noGlasses },
            { key: 'neutralExpression' as const, label: t.checks.checklistItems.neutralExpression },
            { key: 'recentSixMonths' as const, label: t.checks.checklistItems.recentSixMonths },
            { key: 'noHatsOrUniforms' as const, label: t.checks.checklistItems.noHatsOrUniforms },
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
