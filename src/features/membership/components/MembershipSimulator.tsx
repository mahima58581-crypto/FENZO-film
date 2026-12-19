import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';

interface MembershipSimulatorProps {
  language: Language;
  onSimulateScenario: (
    scenario:
      | 'active_gold'
      | 'expiring_soon'
      | 'expired'
      | 'cancelled'
      | 'pending'
      | 'none'
      | 'standard'
      | 'black'
  ) => Promise<unknown>;
  onResetDefault: () => Promise<unknown>;
}

export const MembershipSimulator: React.FC<MembershipSimulatorProps> = ({
  language,
  onSimulateScenario,
  onResetDefault,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const [isOpen, setIsOpen] = useState(false);

  const scenarios: {
    id:
      | 'active_gold'
      | 'expiring_soon'
      | 'expired'
      | 'cancelled'
      | 'pending'
      | 'none'
      | 'standard'
      | 'black';
    label: string;
  }[] = [
    { id: 'active_gold', label: copy.scenarioActiveGold },
    { id: 'expiring_soon', label: copy.scenarioExpiringSoon },
    { id: 'expired', label: copy.scenarioExpired },
    { id: 'cancelled', label: copy.scenarioCancelled },
    { id: 'pending', label: copy.scenarioPending },
    { id: 'none', label: copy.scenarioNoSub },
    { id: 'standard', label: copy.scenarioStandard },
    { id: 'black', label: copy.scenarioBlack },
  ];

  return (
    <div className="rounded-2xl bg-[#F4F6F5]/90 dark:bg-[#111416]/90 border border-[#111412]/[0.08] dark:border-white/[0.08] px-4 py-2.5 text-xs text-[#555E58] dark:text-[#92999A]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 min-h-[34px] px-2 text-xs font-medium text-[#141815]/90 dark:text-[#F5F7F5]/90 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
        >
          <AppIcon name="ui.filter" size={14} tone="active" />
          <span>{copy.simulatorHeading}</span>
          <AppIcon name={isOpen ? 'ui.chevronUp' : 'ui.chevronDown'} size={14} className="text-[#555E58] dark:text-[#92999A]" />
        </button>

        <button
          type="button"
          onClick={() => void onResetDefault()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-[#181C1E] px-3 py-1.5 text-[11px] font-medium text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/[0.08] dark:border-white/[0.08] hover:border-[#70E000]/50 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
        >
          <AppIcon name="ui.undo" size={12} />
          <span>{copy.resetDefaultCta}</span>
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08] space-y-2.5">
          <p className="text-[11px] text-[#555E58] dark:text-[#92999A]">{copy.simulatorSubtitle}</p>
          <div className="flex flex-wrap items-center gap-2">
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => void onSimulateScenario(sc.id)}
                className="rounded-lg bg-white dark:bg-[#181C1E] px-3 py-1.5 text-xs font-medium text-[#141815]/90 dark:text-[#F5F7F5]/90 border border-[#111412]/[0.08] dark:border-white/[0.08] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
