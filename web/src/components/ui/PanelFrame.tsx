import React from 'react';

interface PanelFrameProps {
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Editorial Swiss panel container with clean Neo-Grotesque title & hairline rules.
 */
export const PanelFrame: React.FC<PanelFrameProps> = ({
  title,
  subtitle,
  headerRight,
  children,
  className = '',
}) => {
  return (
    <section
      className={`relative flex h-full w-full flex-col overflow-hidden border border-[var(--border-default)] bg-[var(--surface-panel)] ${className}`}
    >
      <header className="flex shrink-0 items-baseline justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] px-4 py-2.5">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h2 className="font-editorial truncate text-[16px] font-medium text-[var(--ink-primary)]">
            {title}
          </h2>
          {subtitle && (
            <span className="truncate text-[13px] tracking-[0.04em] text-[var(--ink-dim)]">
              {subtitle}
            </span>
          )}
        </div>

        {headerRight && (
          <div className="flex shrink-0 items-center gap-2.5">{headerRight}</div>
        )}
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
};
