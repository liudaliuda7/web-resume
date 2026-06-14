import { create } from 'zustand';
import { wsService } from '@/lib/websocket';
import { operationDebouncer } from '@/lib/operationDebouncer';
import { lamportClock } from '@/lib/lamportClock';
import {
  OperationMessage,
  PresenceMessage,
  SessionUser,
  CursorMessage,
} from '@/types/collaboration';
import * as operationPipeline from '@/lib/sync/operationPipeline';

interface CollaborationState {
  isConnected: boolean;
  isConnecting: boolean;
  resumeId: number | null;
  myRole: 'OWNER' | 'EDITOR' | 'VIEWER' | null;
  collaborators: SessionUser[];
  cursors: Map<string, CursorMessage>;
  connectionError: string | null;

  connect: (resumeId: number, token: string) => void;
  disconnect: () => void;
  sendOperation: (op: OperationMessage) => void;
  sendCursorUpdate: (cursor: CursorMessage) => void;
  requestSave: () => void;
  setOnRemoteOperation: (handler: ((op: OperationMessage) => void) | null) => void;
  setOnStateReceived: (handler: ((data: string) => void) | null) => void;
}

let onRemoteOperation: ((op: OperationMessage) => void) | null = null;
let onStateReceived: ((data: string) => void) | null = null;

export const useCollaborationStore = create<CollaborationState>((set, get) => ({
  isConnected: false,
  isConnecting: false,
  resumeId: null,
  myRole: null,
  collaborators: [],
  cursors: new Map(),
  connectionError: null,

  connect: (resumeId: number, token: string) => {
    set({ isConnecting: true, connectionError: null, resumeId });

    wsService.connect(
      token,
      () => {
        set({ isConnected: true, isConnecting: false });
        operationPipeline.setWsConnected(true);

        wsService.subscribe(`/topic/resume/${resumeId}/operations`, (msg) => {
          const op = msg as OperationMessage;
          lamportClock.receive(op.lamportTimestamp);
          if (onRemoteOperation) {
            onRemoteOperation(op);
          }
        });

        wsService.subscribe(`/topic/resume/${resumeId}/presence`, (msg) => {
          const presence = msg as PresenceMessage;
          const state = get();

          if (presence.type === 'JOIN' || presence.type === 'LEAVE') {
            if (presence.activeUsers) {
              set({ collaborators: presence.activeUsers });
            }
          } else if (presence.type === 'CURSOR' && presence.cursor) {
            const newCursors = new Map(state.cursors);
            newCursors.set(presence.userId, presence.cursor);
            set({ cursors: newCursors });
          }
        });

        wsService.subscribe(`/topic/resume/${resumeId}/saved`, () => {});

        wsService.subscribe(`/user/queue/state`, (msg) => {
          const stateMsg = msg as { data: string; role: string; serverLamport?: number };
          set({ myRole: stateMsg.role as 'OWNER' | 'EDITOR' | 'VIEWER' });
          if (stateMsg.serverLamport) {
            lamportClock.sync(stateMsg.serverLamport);
          }
          if (onStateReceived) {
            onStateReceived(stateMsg.data);
          }
        });

        wsService.subscribe(`/user/queue/errors`, (msg) => {
          const err = msg as { error?: string; type?: string; operationId?: string; serverLamport?: number };
          if (err.type === 'OPERATION_REJECTED') {
            if (err.serverLamport) {
              lamportClock.sync(err.serverLamport);
            }
          } else if (err.error) {
            set({ connectionError: err.error });
          }
        });

        wsService.send(`/app/resume/${resumeId}/join`, {});

        const wsSendFn = (op: OperationMessage) => {
          wsService.send(`/app/resume/${resumeId}/operation`, op);
        };

        operationPipeline.setLiveSender(wsSendFn);

        operationDebouncer.setSendFn((op) => {
          operationPipeline.dispatch(String(resumeId), op);
        });
      },
      (error) => {
        set({ isConnected: false, isConnecting: false, connectionError: error });
        operationPipeline.setWsConnected(false);
      }
    );
  },

  disconnect: () => {
    const { resumeId } = get();
    if (resumeId) {
      operationDebouncer.flush();
      wsService.send(`/app/resume/${resumeId}/leave`, {});
    }
    wsService.disconnect();
    operationDebouncer.clear();
    operationPipeline.setWsConnected(false);
    operationPipeline.setLiveSender(null);
    operationPipeline.persistLamportClock();
    lamportClock.reset();
    set({
      isConnected: false,
      isConnecting: false,
      resumeId: null,
      myRole: null,
      collaborators: [],
      cursors: new Map(),
      connectionError: null,
    });
  },

  sendOperation: (op: OperationMessage) => {
    const { resumeId } = get();
    if (!resumeId) return;

    if (op.type === 'UPDATE_FIELD' || op.type === 'UPDATE_ITEM') {
      operationDebouncer.debounce(op);
    } else {
      operationPipeline.dispatch(String(resumeId), op);
    }
  },

  sendCursorUpdate: (cursor: CursorMessage) => {
    const { resumeId } = get();
    if (resumeId) {
      wsService.send(`/app/resume/${resumeId}/cursor`, cursor);
    }
  },

  requestSave: () => {
    const { resumeId } = get();
    if (resumeId) {
      operationDebouncer.flush();
      wsService.send(`/app/resume/${resumeId}/save`, {});
    }
  },

  setOnRemoteOperation: (handler) => {
    onRemoteOperation = handler;
  },

  setOnStateReceived: (handler) => {
    onStateReceived = handler;
  },
}));
