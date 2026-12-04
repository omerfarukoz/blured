import { useCallback, useEffect, useRef, useState } from 'react';
import { env } from '../config/env';
import { fleetApi } from '../services/fleetApi';
import { TelemetrySocket } from '../services/telemetrySocket';
import type { ConnectionStatus, TelemetryWsEvent } from '../types/api';
import type {
  Cargo,
  RegisterObjectPayload,
  Task,
  UnknownObject,
  Vehicle,
} from '../types/fleet';

function upsertById<T extends { id: string }>(items: T[], next: T): T[] {
  const index = items.findIndex((item) => item.id === next.id);
  if (index === -1) return [...items, next];
  const copy = items.slice();
  copy[index] = next;
  return copy;
}

/**
 * Primary production data hook connected directly to REST API + WebSocket telemetry.
 */
export function useFleetData() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [unknownObjects, setUnknownObjects] = useState<UnknownObject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('connecting');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const refetchAbortRef = useRef<AbortController | null>(null);

  const notify = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      refetchAbortRef.current?.abort();
    };
  }, []);

  const loadSnapshot = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      try {
        const snapshot = await fleetApi.fetchSnapshot(signal);
        setVehicles(snapshot.vehicles ?? []);
        setCargos(snapshot.cargos ?? []);
        setUnknownObjects(snapshot.unknownObjects ?? []);
        setTasks(snapshot.tasks ?? []);
      } catch (err) {
        if (signal?.aborted) return;
        const msg =
          err instanceof Error ? err.message : 'Sunucu verisi alınamadı.';
        notify(`Bağlantı hatası: ${msg}`);
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [notify],
  );

  // Initial REST snapshot + live WebSocket telemetry stream
  useEffect(() => {
    const abortController = new AbortController();
    void loadSnapshot(abortController.signal);

    const socket = new TelemetrySocket(env.wsUrl);
    const unsubStatus = socket.onStatusChange(setConnectionStatus);
    const unsubEvent = socket.onEvent((event: TelemetryWsEvent) => {
      switch (event.type) {
        case 'snapshot':
          setVehicles(event.payload.vehicles ?? []);
          setCargos(event.payload.cargos ?? []);
          setUnknownObjects(event.payload.unknownObjects ?? []);
          setTasks(event.payload.tasks ?? []);
          break;
        case 'vehicle.updated':
          setVehicles((prev) => upsertById(prev, event.payload));
          break;
        case 'vehicle.removed':
          setVehicles((prev) => prev.filter((v) => v.id !== event.payload.id));
          break;
        case 'cargo.updated':
          setCargos((prev) => upsertById(prev, event.payload));
          break;
        case 'cargo.removed':
          setCargos((prev) => prev.filter((c) => c.id !== event.payload.id));
          break;
        case 'unknown.detected':
          setUnknownObjects((prev) => upsertById(prev, event.payload));
          break;
        case 'unknown.removed':
          setUnknownObjects((prev) =>
            prev.filter((u) => u.id !== event.payload.id),
          );
          break;
        case 'task.updated':
          setTasks((prev) => upsertById(prev, event.payload));
          break;
        case 'task.removed':
          setTasks((prev) => prev.filter((t) => t.id !== event.payload.id));
          setSelectedTaskId((prev) =>
            prev === event.payload.id ? null : prev,
          );
          break;
      }
    });

    socket.connect();

    return () => {
      abortController.abort();
      unsubStatus();
      unsubEvent();
      socket.disconnect();
    };
  }, [loadSnapshot]);

  const toggleTaskSelection = useCallback((taskId: string) => {
    setSelectedTaskId((prev) => (prev === taskId ? null : taskId));
  }, []);

  const clearTaskSelection = useCallback(() => {
    setSelectedTaskId(null);
  }, []);

  const registerUnknownObject = useCallback(
    async (unknownId: string, payload: RegisterObjectPayload) => {
      try {
        const result = await fleetApi.registerUnknownObject(unknownId, payload);
        setUnknownObjects((prev) => prev.filter((u) => u.id !== unknownId));

        if (result.type === 'vehicle') {
          setVehicles((prev) => upsertById(prev, result.vehicle));
          notify(`"${result.vehicle.name}" araç olarak kaydedildi.`);
        } else {
          setCargos((prev) => upsertById(prev, result.cargo));
          notify(
            `"${result.cargo.name}" (${result.cargo.weightKg} kg) yük olarak kaydedildi.`,
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Kayıt başarısız.';
        notify(`Kayıt hatası: ${msg}`);
        throw err;
      }
    },
    [notify],
  );

  const refetch = useCallback(() => {
    refetchAbortRef.current?.abort();
    const controller = new AbortController();
    refetchAbortRef.current = controller;
    void loadSnapshot(controller.signal);
  }, [loadSnapshot]);

  return {
    vehicles,
    cargos,
    unknownObjects,
    tasks,
    selectedTaskId,
    connectionStatus,
    isLoading,
    toastMessage,
    cameraStreamUrl: env.cameraStreamUrl,
    toggleTaskSelection,
    clearTaskSelection,
    registerUnknownObject,
    refetch,
  };
}
