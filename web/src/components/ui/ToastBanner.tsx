import React from 'react';

interface ToastBannerProps {
  message: string | null;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 border border-[var(--border-accent)] bg-[var(--surface-accent)] px-4 py-2 text-xs text-[var(--ink-primary)] shadow-2xl"
    >
      {message}
    </div>
  );
};
