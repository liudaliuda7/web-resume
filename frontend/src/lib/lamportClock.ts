import { v4 as uuidv4 } from 'uuid';

/**
 * Client-side Lamport clock for causal ordering of operations.
 *
 * Rules:
 * - Increment before each local event (operation send)
 * - On receiving a remote event: clock = max(local, remote) + 1
 * - Each client has a unique clientId for tie-breaking
 */
class LamportClock {
  private counter = 0;
  private _clientId: string;

  constructor() {
    this._clientId = uuidv4();
  }

  get clientId(): string {
    return this._clientId;
  }

  /**
   * Increment clock for a local event. Returns the new timestamp.
   */
  tick(): number {
    this.counter += 1;
    return this.counter;
  }

  /**
   * Update clock upon receiving a remote event.
   * Advances past the remote timestamp to maintain causal ordering.
   */
  receive(remoteTimestamp: number): number {
    this.counter = Math.max(this.counter, remoteTimestamp) + 1;
    return this.counter;
  }

  /**
   * Get current clock value without incrementing.
   */
  current(): number {
    return this.counter;
  }

  /**
   * Sync clock to server-provided value (e.g., on join/reconnect).
   */
  sync(serverLamport: number): void {
    this.counter = Math.max(this.counter, serverLamport);
  }

  /**
   * Reset the clock (on disconnect).
   */
  reset(): void {
    this.counter = 0;
    this._clientId = uuidv4();
  }
}

export const lamportClock = new LamportClock();
