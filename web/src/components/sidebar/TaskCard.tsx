import React from 'react';
import type { Cargo, Task, TaskStatus } from '../../types/fleet';
import { StatusBadge, type BadgeTone } from '../ui/StatusBadge';

interface TaskCardProps {
  task: Task;
  vehicleName: string;
  cargo?: Cargo;
  isSelected: boolean;
  onSelect: () => void;
}

const TASK_STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; tone: BadgeTone; barColor: string }
> = {
  active: {
    label: 'Aktif',
    tone: 'active',
    barColor: 'var(--palette-paper)',
  },
  error: {
    label: 'Uyarı',
    tone: 'attention',
    barColor: 'var(--palette-mauve)',
  },
  pending: {
    label: 'Bekliyor',
    tone: 'muted',
    barColor: 'var(--palette-ash)',
  },
  completed: {
    label: 'Tamamlandı',
    tone: 'plum',
    barColor: 'var(--palette-mauve)',
  },
};

/**
 * Calm horizontal Task Card:
 * Left: Task title, assignee name, vehicle & cargo details.
 * Right: Status badge.
 * Clicking isolates the task's objects and route on the 3D map.
 */
export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  vehicleName,
  cargo,
  isSelected,
  onSelect,
}) => {
  const statusCfg = TASK_STATUS_CONFIG[task.status];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full cursor-pointer border p-3.5 text-left transition ${
        isSelected
          ? 'border-[var(--border-accent)] bg-[var(--surface-accent)]'
          : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-default)] hover:bg-[var(--surface-card-hover)]'
      }`}
    >
      {/* Left Info / Right Status */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate text-[16px] font-medium tracking-[0.04em] text-[var(--ink-primary)] uppercase">
              {task.title}
            </h3>
            <span className="font-mono-num shrink-0 text-[12px] text-[var(--ink-dim)] uppercase">
              {task.code}
            </span>
          </div>

          <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
            {task.assigneeName}
            <span className="mx-1.5 text-[var(--ink-dim)]">·</span>
            <span className="tracking-[0.04em] text-[var(--ink-primary)] uppercase">
              {vehicleName}
            </span>
          </p>
        </div>

        <StatusBadge label={statusCfg.label} tone={statusCfg.tone} />
      </div>

      {/* Subtle Progress Line & Cargo Info */}
      <div className="mt-3">
        <div className="h-[2px] w-full bg-[var(--border-default)]">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${task.progress}%`,
              backgroundColor: statusCfg.barColor,
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-[13px] text-[var(--ink-muted)]">
          <span className="truncate">
            {cargo ? `${cargo.name} (${cargo.weightKg} kg)` : 'Yük atanmamış'}
          </span>
          <span className="font-mono-num ml-2 shrink-0 text-[12px] text-[var(--ink-secondary)]">
            %{task.progress}
          </span>
        </div>
      </div>
    </button>
  );
};
