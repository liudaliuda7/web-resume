import { OperationMessage } from '@/types/collaboration';

type SendFn = (op: OperationMessage) => void;

class OperationDebouncer {
  private timers: Map<string, NodeJS.Timeout> = new Map();
  private pendingOps: Map<string, OperationMessage> = new Map();
  private sendFn: SendFn | null = null;
  private delay: number;

  constructor(delay = 300) {
    this.delay = delay;
  }

  setSendFn(fn: SendFn): void {
    this.sendFn = fn;
  }

  debounce(op: OperationMessage): void {
    const key = this.getKey(op);
    this.pendingOps.set(key, op);

    const existingTimer = this.timers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const timer = setTimeout(() => {
      const pendingOp = this.pendingOps.get(key);
      if (pendingOp && this.sendFn) {
        this.sendFn(pendingOp);
      }
      this.pendingOps.delete(key);
      this.timers.delete(key);
    }, this.delay);

    this.timers.set(key, timer);
  }

  flush(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    if (this.sendFn) {
      this.pendingOps.forEach((op) => this.sendFn!(op));
    }
    this.pendingOps.clear();
  }

  clear(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    this.pendingOps.clear();
  }

  private getKey(op: OperationMessage): string {
    return `${op.section}:${op.itemId || ''}:${op.field || ''}`;
  }
}

export const operationDebouncer = new OperationDebouncer();
