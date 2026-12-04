import React from 'react';

export type BadgeTone = 'active' | 'attention' | 'muted' | 'plum';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  active:
    'border-[var(--palette-paper)] bg-[var(--palette-paper)] text-[var(--ink-inverted)]',
  attention:
    'border-[var(--palette-mauve)] bg-[var(--palette-plum)] text-[var(--palette-paper)]',
  plum:
    'border-[var(--border-accent)] bg-[var(--surface-accent)] text-[var(--palette-silver)]',
  muted:
    'border-[var(--border-default)] bg-transparent text-[var(--ink-muted)]',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'muted',
}) => {
  return (
    <span
      className={`inline-flex shrink-0 items-center border px-2 py-0.5 text-[12px] font-medium tracking-[0.06em] uppercase ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
};
