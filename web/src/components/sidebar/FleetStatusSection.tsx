import React from 'react';
import type { Vehicle } from '../../types/fleet';
import { PanelFrame } from '../ui/PanelFrame';
import { StatusBadge } from '../ui/StatusBadge';

interface FleetStatusSectionProps {
  vehicles: Vehicle[];
}

export const FleetStatusSection: React.FC<FleetStatusSectionProps> = ({
  vehicles,
}) => {
  const activeCount = vehicles.filter((v) => v.status === 'active').length;

  return (
    <PanelFrame
      title="Filo"
      headerRight={
        <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
          {activeCount}/{vehicles.length} aktif
        </span>
      }
      className="max-h-[40%]"
    >
      <div className="flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto">
        {vehicles.length === 0 ? (
          <p className="px-4 py-6 text-center text-[13px] text-[var(--ink-dim)]">
            Henüz kayıtlı araç yok.
          </p>
        ) : (
          vehicles.map((vehicle) => {
            const isAttention = vehicle.status === 'error';
            const isActive = vehicle.status === 'active';

            return (
              <div
                key={vehicle.id}
                className={`relative flex items-start justify-between gap-3 px-4 py-3.5 transition ${
                  isAttention
                    ? 'bg-[var(--status-attention-bg)]/55'
                    : 'hover:bg-[var(--surface-elevated)]'
                }`}
              >
                {/* Subtle Left Accent */}
                <span
                  className="absolute top-0 bottom-0 left-0 w-[2px]"
                  style={{
                    backgroundColor: isAttention
                      ? 'var(--palette-mauve)'
                      : isActive
                        ? 'var(--palette-paper)'
                        : 'transparent',
                  }}
                />

                <div className="min-w-0">
                  <p className="text-[16px] font-medium tracking-[0.04em] text-[var(--ink-primary)] uppercase">
                    {vehicle.name}
                  </p>
                  {vehicle.statusNote && (
                    <p className="mt-0.5 truncate text-[13px] text-[var(--ink-muted)]">
                      {vehicle.statusNote}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <StatusBadge
                    label={
                      isAttention
                        ? 'Müdahale'
                        : isActive
                          ? 'Aktif'
                          : 'Hazır'
                    }
                    tone={
                      isAttention ? 'attention' : isActive ? 'active' : 'muted'
                    }
                  />
                  <span className="font-mono-num text-[12px] text-[var(--ink-dim)]">
                    %{vehicle.battery} PİL
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </PanelFrame>
  );
};
