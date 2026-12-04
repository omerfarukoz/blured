import type {
  Cargo,
  RegisterObjectPayload,
  Task,
  UnknownObject,
  Vehicle,
} from './fleet';

export type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';

export interface FleetSnapshotResponse {
  vehicles: Vehicle[];
  cargos: Cargo[];
  unknownObjects: UnknownObject[];
  tasks: Task[];
  timestamp?: string;
}

export type RegisterObjectRequest = RegisterObjectPayload;

export type RegisterObjectResponse =
  | {
      type: 'vehicle';
      unknownId: string;
      vehicle: Vehicle;
    }
  | {
      type: 'cargo';
      unknownId: string;
      cargo: Cargo;
    };

/**
 * Discriminated union for real-time WebSocket telemetry messages.
 */
export type TelemetryWsEvent =
  | { type: 'snapshot'; payload: FleetSnapshotResponse }
  | { type: 'vehicle.updated'; payload: Vehicle }
  | { type: 'vehicle.removed'; payload: { id: string } }
  | { type: 'cargo.updated'; payload: Cargo }
  | { type: 'cargo.removed'; payload: { id: string } }
  | { type: 'unknown.detected'; payload: UnknownObject }
  | { type: 'unknown.removed'; payload: { id: string } }
  | { type: 'task.updated'; payload: Task }
  | { type: 'task.removed'; payload: { id: string } };
