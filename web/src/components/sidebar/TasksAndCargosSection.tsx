import React, { useState } from 'react';
import type { Cargo, Task, Vehicle } from '../../types/fleet';
import { PanelFrame } from '../ui/PanelFrame';
import { StatusBadge, type BadgeTone } from '../ui/StatusBadge';
import { TaskCard } from './TaskCard';

interface TasksAndCargosSectionProps {
  vehicles: Vehicle[];
  cargos: Cargo[];
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
}

const CARGO_STATUS_META: Record<
  Cargo['status'],
  { label: string; tone: BadgeTone }
> = {
  waiting: { label: 'Bekliyor', tone: 'muted' },
  in_transit: { label: 'Taşınıyor', tone: 'active' },
  delivered: { label: 'Teslim', tone: 'plum' },
};

export const TasksAndCargosSection: React.FC<TasksAndCargosSectionProps> = ({
  vehicles,
  cargos,
  tasks,
  selectedTaskId,
  onSelectTask,
}) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'cargos'>('tasks');

  const getVehicleName = (vehicleId: string) =>
    vehicles.find((v) => v.id === vehicleId)?.name ?? 'Atanmamış';

  const getCargo = (cargoId: string) => cargos.find((c) => c.id === cargoId);

  return (
    <PanelFrame
      title="Görevler ve Yükler"
      headerRight={
        <div className="flex items-center gap-3 text-[13px] tracking-[0.06em] uppercase">
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`cursor-pointer border-b pb-0.5 transition ${
              activeTab === 'tasks'
                ? 'border-[var(--palette-paper)] font-medium text-[var(--ink-primary)]'
                : 'border-transparent text-[var(--ink-dim)] hover:text-[var(--ink-secondary)]'
            }`}
          >
            Görevler({tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cargos')}
            className={`cursor-pointer border-b pb-0.5 transition ${
              activeTab === 'cargos'
                ? 'border-[var(--palette-paper)] font-medium text-[var(--ink-primary)]'
                : 'border-transparent text-[var(--ink-dim)] hover:text-[var(--ink-secondary)]'
            }`}
          >
            Yükler({cargos.length})
          </button>
        </div>
      }
      className="min-h-0 flex-1"
    >
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {activeTab === 'tasks' ? (
          tasks.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-[var(--ink-dim)]">
              Aktif görev bulunmuyor.
            </p>
          ) : (
            <>
              <p className="text-[12px] text-[var(--ink-dim)]">
                Bir göreve tıklayarak haritada yalnızca ilgili cisimleri ve
                rotayı görebilirsiniz.
              </p>
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  vehicleName={getVehicleName(task.vehicleId)}
                  cargo={getCargo(task.cargoId)}
                  isSelected={selectedTaskId === task.id}
                  onSelect={() => onSelectTask(task.id)}
                />
              ))}
            </>
          )
        ) : cargos.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-[var(--ink-dim)]">
            Henüz kayıtlı yük bulunmuyor.
          </p>
        ) : (
          <div className="space-y-2">
            {cargos.map((cargo) => {
              const meta = CARGO_STATUS_META[cargo.status];
              return (
                <div
                  key={cargo.id}
                  className="flex items-center justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                      {cargo.name}
                    </p>
                    <p className="font-mono-num mt-1 text-[12px] text-[var(--ink-muted)]">
                      {cargo.weightKg} kg
                      <span className="mx-1.5 text-[var(--ink-dim)]">·</span>
                      ArUco #{cargo.arucoId}
                    </p>
                  </div>

                  <StatusBadge label={meta.label} tone={meta.tone} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PanelFrame>
  );
};
