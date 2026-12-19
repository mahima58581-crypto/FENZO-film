import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface SecurityAndArchitectureNoticeProps {
  language: Language;
}

export const SecurityAndArchitectureNotice: React.FC<SecurityAndArchitectureNoticeProps> = ({
  language,
}) => {
  const copy = DOWNLOADS_COPY[language].architectureNotice;

  return (
    <aside className="fenzo-downloads-surface rounded-2xl p-5 space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111412]/8 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25">
          <AppIcon name="sub.alert" size="xs" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">{copy.title}</h3>
          <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.summary}</p>
        </div>
      </div>

      <ul className="space-y-1.5 text-xs text-[#191A1F]/85 dark:text-[#9D9FA8] list-disc ps-5 leading-relaxed">
        {copy.points.map((point, idx) => (
          <li key={idx}>{point}</li>
        ))}
      </ul>
    </aside>
  );
};
