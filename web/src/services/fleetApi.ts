import type {
  FleetSnapshotResponse,
  RegisterObjectRequest,
  RegisterObjectResponse,
} from '../types/api';
import type { Cargo, Task, UnknownObject, Vehicle } from '../types/fleet';
import { httpRequest } from './httpClient';

/**
 * REST API adapter for the Autonomous Mobile Fleet backend.
 * Adjust endpoint paths here if your backend uses different routes.
 */
export const fleetApi = {
  fetchSnapshot(signal?: AbortSignal): Promise<FleetSnapshotResponse> {
    return httpRequest<FleetSnapshotResponse>('/fleet/snapshot', { signal });
  },

  fetchVehicles(signal?: AbortSignal): Promise<Vehicle[]> {
    return httpRequest<Vehicle[]>('/vehicles', { signal });
  },

  fetchCargos(signal?: AbortSignal): Promise<Cargo[]> {
    return httpRequest<Cargo[]>('/cargos', { signal });
  },

  fetchUnknownObjects(signal?: AbortSignal): Promise<UnknownObject[]> {
    return httpRequest<UnknownObject[]>('/unknown-objects', { signal });
  },

  fetchTasks(signal?: AbortSignal): Promise<Task[]> {
    return httpRequest<Task[]>('/tasks', { signal });
  },

  registerUnknownObject(
    unknownId: string,
    payload: RegisterObjectRequest,
  ): Promise<RegisterObjectResponse> {
    return httpRequest<RegisterObjectResponse>(
      `/unknown-objects/${encodeURIComponent(unknownId)}/register`,
      {
        method: 'POST',
        body: payload,
      },
    );
  },
};
