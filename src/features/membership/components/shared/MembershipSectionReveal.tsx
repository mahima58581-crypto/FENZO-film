import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface MembershipSectionRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  id?: string;
}

export const MembershipSectionReveal: React.FC<MembershipSectionRevealProps> = ({
  children,
  delay = 0,
  className = '',
  id,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.46, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface MembershipSectionHeaderProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const MembershipSectionHeader: React.FC<MembershipSectionHeaderProps> = ({
  id,
  eyebrow,
  title,
  subtitle,
  action,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08] pb-4">
      <div className="space-y-1.5 min-w-0">
        {eyebrow && (
          <div className="flex items-center gap-2">
            <span className="h-[2px] w-4 rounded-full bg-[#70E000]" aria-hidden="true" />
            <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#2D6200] dark:text-[#70E000]">
              {eyebrow}
            </span>
          </div>
        )}
        <h3
          id={id}
          className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F7F5]"
        >
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="shrink-0 self-start sm:self-auto">{action}</div>}
    </div>
  );
};
