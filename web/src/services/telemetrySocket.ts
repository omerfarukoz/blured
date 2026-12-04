import type { ConnectionStatus, TelemetryWsEvent } from '../types/api';

type EventListener = (event: TelemetryWsEvent) => void;
type StatusListener = (status: ConnectionStatus) => void;

const INITIAL_RETRY_MS = 1500;
const MAX_RETRY_MS = 15000;

/**
 * Resilient WebSocket client for real-time fleet telemetry with
 * automatic exponential backoff reconnection.
 */
export class TelemetrySocket {
  private readonly url: string;
  private socket: WebSocket | null = null;
  private retryDelayMs = INITIAL_RETRY_MS;
  private retryTimer: number | null = null;
  private manuallyClosed = false;

  private readonly eventListeners = new Set<EventListener>();
  private readonly statusListeners = new Set<StatusListener>();

  constructor(url: string) {
    this.url = url;
  }

  connect(): void {
    this.manuallyClosed = false;
    this.openSocket(false);
  }

  disconnect(): void {
    this.manuallyClosed = true;
    this.clearRetryTimer();
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.emitStatus('disconnected');
  }

  onEvent(listener: EventListener): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  private openSocket(isRetry: boolean): void {
    this.clearRetryTimer();
    this.emitStatus(isRetry ? 'reconnecting' : 'connecting');

    try {
      const ws = new WebSocket(this.url);
      this.socket = ws;

      ws.onopen = () => {
        this.retryDelayMs = INITIAL_RETRY_MS;
        this.emitStatus('connected');
      };

      ws.onmessage = (messageEvent) => {
        if (typeof messageEvent.data !== 'string') return;
        try {
          const parsed = JSON.parse(messageEvent.data) as TelemetryWsEvent;
          if (parsed && typeof parsed.type === 'string') {
            this.eventListeners.forEach((listener) => listener(parsed));
          }
        } catch {
          // Ignore malformed non-JSON frames
        }
      };

      ws.onerror = () => {
        // onclose will trigger reconnection flow
      };

      ws.onclose = () => {
        this.socket = null;
        if (this.manuallyClosed) {
          this.emitStatus('disconnected');
          return;
        }
        this.scheduleReconnect();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    this.emitStatus('reconnecting');
    const delay = this.retryDelayMs;
    this.retryDelayMs = Math.min(this.retryDelayMs * 2, MAX_RETRY_MS);
    this.retryTimer = window.setTimeout(() => {
      if (!this.manuallyClosed) {
        this.openSocket(true);
      }
    }, delay);
  }

  private clearRetryTimer(): void {
    if (this.retryTimer !== null) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  private emitStatus(status: ConnectionStatus): void {
    this.statusListeners.forEach((listener) => listener(status));
  }
}
