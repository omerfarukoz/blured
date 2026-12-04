export type Vec3 = [number, number, number];

export type VehicleStatus = 'active' | 'idle' | 'error';

export interface Vehicle {
  id: string;
  name: string;
  status: VehicleStatus;
  statusNote?: string;
  position: Vec3;
  rotation: number;
  battery: number;
  color: string;
}

export type CargoStatus = 'waiting' | 'in_transit' | 'delivered';

export interface Cargo {
  id: string;
  name: string;
  weightKg: number;
  status: CargoStatus;
  position: Vec3;
  arucoId: number;
  assignedTaskId?: string;
}

export interface UnknownObject {
  id: string;
  detectedAt: string;
  position: Vec3;
  estimatedSize: [number, number, number];
  confidence: number;
}

export type TaskStatus = 'active' | 'error' | 'pending' | 'completed';

export interface Task {
  id: string;
  code: string;
  title: string;
  assigneeName: string;
  vehicleId: string;
  cargoId: string;
  status: TaskStatus;
  progress: number;
  route: Vec3[];
  color: string;
}

export type RegisterObjectPayload =
  | {
      type: 'vehicle';
      name: string;
    }
  | {
      type: 'cargo';
      name: string;
      weightKg: number;
    };
