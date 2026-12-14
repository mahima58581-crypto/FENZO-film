import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sliders, Undo2 } from 'lucide-react';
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
    <div className="rounded-2xl bg-[#111416]/90 border border-white/[0.08] px-4 py-2.5 text-xs text-[#92999A]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 min-h-[34px] px-2 text-xs font-medium text-[#F5F7F5]/90 hover:text-[#70E000] transition-colors cursor-pointer"
        >
          <Sliders className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
          <span>{copy.simulatorHeading}</span>
          {isOpen ? (
            <ChevronUp className="h-3.5 w-3.5 text-[#92999A]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-[#92999A]" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => void onResetDefault()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#181C1E] px-3 py-1.5 text-[11px] font-medium text-[#F5F7F5] border border-white/[0.08] hover:border-[#70E000]/50 hover:text-[#70E000] transition-colors cursor-pointer"
        >
          <Undo2 className="h-3 w-3" aria-hidden="true" />
          <span>{copy.resetDefaultCta}</span>
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 pt-3 border-t border-white/[0.08] space-y-2.5">
          <p className="text-[11px] text-[#92999A]">{copy.simulatorSubtitle}</p>
          <div className="flex flex-wrap items-center gap-2">
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => void onSimulateScenario(sc.id)}
                className="rounded-lg bg-[#181C1E] px-3 py-1.5 text-xs font-medium text-[#F5F7F5]/90 border border-white/[0.08] hover:border-[#70E000]/55 hover:text-[#70E000] transition-colors cursor-pointer"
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
