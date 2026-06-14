type ExtensionMessageHandler = (action: string, payload: unknown) => void;

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  timeoutId: ReturnType<typeof setTimeout>;
}

const EXTENSION_ID = 'web-resume-extension';
const HANDSHAKE_TIMEOUT_MS = 5_000;
const REQUEST_TIMEOUT_MS = 120_000;

class ExtensionBridge {
  private connected = false;
  private pendingRequests = new Map<string, PendingRequest>();
  private listeners = new Set<ExtensionMessageHandler>();
  private messageHandler: ((event: MessageEvent) => void) | null = null;

  init(): void {
    if (this.messageHandler) return;

    this.messageHandler = (event: MessageEvent) => {
      if (event.data?.source !== EXTENSION_ID) return;

      const { type, requestId, payload, error } = event.data;

      if (type === 'extension:connected') {
        this.connected = true;
        return;
      }

      if (type === 'extension:disconnected') {
        this.connected = false;
        this.rejectAllPending('Extension disconnected');
        return;
      }

      if (type === 'extension:response' && requestId) {
        const pending = this.pendingRequests.get(requestId);
        if (pending) {
          clearTimeout(pending.timeoutId);
          this.pendingRequests.delete(requestId);
          if (error) {
            pending.reject(new Error(error));
          } else {
            pending.resolve(payload);
          }
        }
        return;
      }

      if (type === 'extension:event') {
        this.listeners.forEach((listener) => listener(payload?.action, payload?.data));
      }
    };

    window.addEventListener('message', this.messageHandler);
    this.ping();
  }

  destroy(): void {
    if (this.messageHandler) {
      window.removeEventListener('message', this.messageHandler);
      this.messageHandler = null;
    }
    this.rejectAllPending('Bridge destroyed');
    this.connected = false;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async ping(): Promise<boolean> {
    try {
      window.postMessage(
        { source: 'web-resume-app', type: 'ping', requestId: 'ping' },
        '*'
      );
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Ping timeout')), HANDSHAKE_TIMEOUT_MS);
        const handler = (event: MessageEvent) => {
          if (event.data?.source === EXTENSION_ID && event.data?.type === 'pong') {
            clearTimeout(timeout);
            window.removeEventListener('message', handler);
            resolve();
          }
        };
        window.addEventListener('message', handler);
      });
      this.connected = true;
      return true;
    } catch {
      this.connected = false;
      return false;
    }
  }

  async send(action: string, payload: unknown): Promise<unknown> {
    if (!this.connected) {
      throw new Error('Extension not connected');
    }

    const requestId = crypto.randomUUID();

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error(`Extension request timed out: ${action}`));
      }, REQUEST_TIMEOUT_MS);

      this.pendingRequests.set(requestId, { resolve, reject, timeoutId });

      window.postMessage(
        { source: 'web-resume-app', type: 'extension:request', requestId, action, payload },
        '*'
      );
    });
  }

  onEvent(handler: ExtensionMessageHandler): () => void {
    this.listeners.add(handler);
    return () => this.listeners.delete(handler);
  }

  private rejectAllPending(reason: string): void {
    this.pendingRequests.forEach((pending) => {
      clearTimeout(pending.timeoutId);
      pending.reject(new Error(reason));
    });
    this.pendingRequests.clear();
  }
}

export const extensionBridge = new ExtensionBridge();
