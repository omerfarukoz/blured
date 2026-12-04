import React from 'react';
import type { ConnectionStatus } from '../../types/api';

interface TopBarProps {
  connectionStatus: ConnectionStatus;
  isLoading: boolean;
  vehicleCount: number;
  unknownCount: number;
  onRefetch: () => void;
}

const CONNECTION_LABEL: Record<ConnectionStatus, string> = {
  connecting: 'BAĞLANIYOR',
  connected: 'BAĞLI',
  reconnecting: 'YENİDEN BAĞLANIYOR',
  disconnected: 'BAĞLANTI YOK',
};

export const TopBar: React.FC<TopBarProps> = ({
  connectionStatus,
  isLoading,
  vehicleCount,
  unknownCount,
  onRefetch,
}) => {
  const isConnected = connectionStatus === 'connected';
  const isIssue =
    connectionStatus === 'disconnected' || connectionStatus === 'reconnecting';

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-canvas)] px-5">
      <div className="flex items-baseline gap-4">
        <h1 className="font-editorial text-[19px] font-medium text-[var(--ink-primary)]">
          Otonom Filo
        </h1>
        <span className="hidden text-[13px] tracking-[0.06em] text-[var(--ink-dim)] uppercase sm:inline">
          Depolar için dağıtık mobil filo sistemi
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="font-mono-num mr-1 hidden items-center gap-3 text-[13px] tracking-[0.06em] text-[var(--ink-muted)] uppercase md:flex">
          <span>Filo({vehicleCount})</span>
          <span
            className={
              unknownCount > 0 ? 'text-[var(--palette-silver)]' : undefined
            }
          >
            Tanımsız({unknownCount})
          </span>
          <span
            className={`border px-2 py-0.5 text-[11px] ${
              isConnected
                ? 'border-[var(--palette-paper)] bg-[var(--palette-paper)] text-[var(--ink-inverted)]'
                : isIssue
                  ? 'border-[var(--palette-mauve)] bg-[var(--palette-plum)] text-[var(--palette-paper)]'
                  : 'border-[var(--border-default)] text-[var(--ink-muted)]'
            }`}
          >
            {CONNECTION_LABEL[connectionStatus]}
          </span>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={onRefetch}
          className="cursor-pointer border border-[var(--border-default)] bg-transparent px-3 py-1 text-[13px] font-medium tracking-[0.06em] text-[var(--ink-secondary)] uppercase transition hover:border-[var(--palette-paper)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Yükleniyor...' : 'Yenile'}
        </button>
      </div>
    </header>
  );
};
