import { v4 as uuidv4 } from 'uuid';

class LamportClock {
  private counter = 0;
  private _clientId: string;

  constructor() {
    this._clientId = uuidv4();
  }

  get clientId(): string {
    return this._clientId;
  }

  tick(): number {
    this.counter += 1;
    return this.counter;
  }

  receive(remoteTimestamp: number): number {
    this.counter = Math.max(this.counter, remoteTimestamp) + 1;
    return this.counter;
  }

  current(): number {
    return this.counter;
  }

  sync(serverLamport: number): void {
    this.counter = Math.max(this.counter, serverLamport);
  }

  reset(): void {
    this.counter = 0;
    this._clientId = uuidv4();
  }

  persist(): { counter: number; clientId: string } {
    return { counter: this.counter, clientId: this._clientId };
  }

  restore(state: { counter: number; clientId: string }): void {
    this.counter = state.counter;
    this._clientId = state.clientId;
  }
}

export const lamportClock = new LamportClock();
