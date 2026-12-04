export interface AppEnvConfig {
  apiBaseUrl: string;
  wsUrl: string;
  cameraStreamUrl: string | null;
  apiTimeoutMs: number;
}

function parseTimeout(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env: AppEnvConfig = {
  apiBaseUrl: (
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
  ).replace(/\/+$/, ''),
  wsUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/telemetry',
  cameraStreamUrl: import.meta.env.VITE_CAMERA_STREAM_URL?.trim() || null,
  apiTimeoutMs: parseTimeout(import.meta.env.VITE_API_TIMEOUT_MS, 8000),
};
