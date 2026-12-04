import React, { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { RotateCcw, X } from 'lucide-react';
import type {
  Cargo,
  RegisterObjectPayload,
  Task,
  UnknownObject,
  Vehicle,
} from '../../types/fleet';
import { PanelFrame } from '../ui/PanelFrame';
import { ArenaScene } from './ArenaScene';

interface DigitalTwinPanelProps {
  vehicles: Vehicle[];
  cargos: Cargo[];
  unknownObjects: UnknownObject[];
  tasks: Task[];
  selectedTaskId: string | null;
  onClearTaskSelection: () => void;
  onRegisterUnknownObject: (
    unknownId: string,
    payload: RegisterObjectPayload,
  ) => Promise<void> | void;
}

export const DigitalTwinPanel: React.FC<DigitalTwinPanelProps> = ({
  vehicles,
  cargos,
  unknownObjects,
  tasks,
  selectedTaskId,
  onClearTaskSelection,
  onRegisterUnknownObject,
}) => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [zoomPercent, setZoomPercent] = useState<number>(68);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [activeUnknownId, setActiveUnknownId] = useState<string | null>(null);

  // Allow Escape key to close open registration popover or exit task focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeUnknownId) {
        setActiveUnknownId(null);
      } else if (selectedTaskId) {
        onClearTaskSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeUnknownId, selectedTaskId, onClearTaskSelection]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId],
  );

  const visibleVehicles = useMemo(
    () =>
      selectedTask
        ? vehicles.filter((v) => v.id === selectedTask.vehicleId)
        : vehicles,
    [vehicles, selectedTask],
  );

  const visibleCargos = useMemo(
    () =>
      selectedTask
        ? cargos.filter((c) => c.id === selectedTask.cargoId)
        : cargos,
    [cargos, selectedTask],
  );

  const visibleUnknowns = useMemo(
    () => (selectedTask ? [] : unknownObjects),
    [unknownObjects, selectedTask],
  );

  const visibleTasks = useMemo(
    () =>
      selectedTask
        ? [selectedTask]
        : tasks.filter((t) => t.status !== 'completed'),
    [tasks, selectedTask],
  );

  return (
    <PanelFrame
      title="Canlı Harita"
      subtitle={
        unknownObjects.length > 0 && !selectedTask
          ? `${unknownObjects.length} tanımsız cisim — üstüne gelip + ile kaydedin`
          : '3B dijital ikiz'
      }
      headerRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLabels((s) => !s)}
            className={`cursor-pointer border px-2 py-0.5 text-[11px] transition ${
              showLabels
                ? 'border-[var(--border-strong)] text-[var(--ink-primary)]'
                : 'border-transparent text-[var(--ink-dim)] hover:text-[var(--ink-secondary)]'
            }`}
          >
            Etiketler
          </button>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
            className="font-mono-num cursor-pointer border border-[var(--border-default)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)] transition hover:border-[var(--palette-paper)] hover:text-[var(--ink-primary)]"
          >
            {viewMode === '3d' ? '2D' : '3D'}
          </button>
        </div>
      }
    >
      {/* Task Focus Banner */}
      {selectedTask && (
        <div className="absolute top-3 left-4 z-20 flex items-center gap-3 border border-[var(--border-strong)] bg-[var(--surface-panel)]/95 px-3 py-1.5 shadow-xl">
          <span className="text-xs text-[var(--ink-primary)]">
            <span className="font-editorial italic text-[var(--ink-secondary)]">
              Odak:
            </span>{' '}
            {selectedTask.code} · {selectedTask.title}
          </span>
          <button
            type="button"
            onClick={onClearTaskSelection}
            className="flex cursor-pointer items-center gap-1 border-l border-[var(--border-default)] pl-2.5 text-[11px] text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
          >
            <X className="h-3 w-3" />
            Tümünü göster
          </button>
        </div>
      )}

      {/* 3D Viewport */}
      <div
        className="relative flex-1"
        onClick={() => {
          if (activeUnknownId) setActiveUnknownId(null);
        }}
      >
        <Canvas
          shadows
          camera={{ position: [-7.5, 7.8, 8.2], fov: 42 }}
          dpr={[1, 2]}
        >
          <ArenaScene
            vehicles={visibleVehicles}
            cargos={visibleCargos}
            unknownObjects={visibleUnknowns}
            tasks={visibleTasks}
            selectedTaskId={selectedTaskId}
            showLabels={showLabels}
            viewMode={viewMode}
            zoomPercent={zoomPercent}
            resetSignal={resetSignal}
            activeUnknownId={activeUnknownId}
            onOpenUnknownPopover={setActiveUnknownId}
            onCloseUnknownPopover={() => setActiveUnknownId(null)}
            onRegisterUnknownObject={onRegisterUnknownObject}
          />
        </Canvas>

        {/* Quiet Minimal Zoom & Reset Strip */}
        <div className="absolute right-3.5 bottom-3.5 z-20 flex flex-col items-center gap-2 border border-[var(--border-default)] bg-[var(--surface-panel)]/90 px-2 py-2.5">
          <input
            type="range"
            min={25}
            max={100}
            value={zoomPercent}
            onChange={(e) => setZoomPercent(Number(e.target.value))}
            aria-label="Yakınlaştırma"
            className="h-20 w-1 cursor-pointer appearance-none bg-[var(--border-default)] accent-[var(--palette-paper)] [writing-mode:vertical-lr] [direction:rtl]"
          />
          <span className="font-mono-num text-[10px] text-[var(--ink-dim)]">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() => {
              setZoomPercent(68);
              setResetSignal((n) => n + 1);
            }}
            title="Görünümü sıfırla"
            className="cursor-pointer pt-1 text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Understated Bottom-left Legend */}
        <div className="pointer-events-none absolute bottom-3.5 left-4 z-10 flex items-center gap-4 text-[11px] text-[var(--ink-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--palette-paper)]" />
            Aktif
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--palette-mauve)]" />
            Uyarı
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-[var(--palette-silver)] bg-[var(--palette-plum)]" />
            Tanımsız
          </span>
        </div>
      </div>
    </PanelFrame>
  );
};
