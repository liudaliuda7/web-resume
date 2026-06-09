import { create } from 'zustand';
import { wsService } from '@/lib/websocket';
import { operationDebouncer } from '@/lib/operationDebouncer';
import {
  OperationMessage,
  PresenceMessage,
  SessionUser,
  CursorMessage,
} from '@/types/collaboration';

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

        wsService.subscribe(`/topic/resume/${resumeId}/operations`, (msg) => {
          const op = msg as OperationMessage;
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
          const stateMsg = msg as { data: string; role: string };
          set({ myRole: stateMsg.role as 'OWNER' | 'EDITOR' | 'VIEWER' });
          if (onStateReceived) {
            onStateReceived(stateMsg.data);
          }
        });

        wsService.subscribe(`/user/queue/errors`, (msg) => {
          const err = msg as { error: string };
          set({ connectionError: err.error });
        });

        wsService.send(`/app/resume/${resumeId}/join`, {});

        operationDebouncer.setSendFn((op) => {
          wsService.send(`/app/resume/${resumeId}/operation`, op);
        });
      },
      (error) => {
        set({ isConnected: false, isConnecting: false, connectionError: error });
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
    if (op.type === 'UPDATE_FIELD' || op.type === 'UPDATE_ITEM') {
      operationDebouncer.debounce(op);
    } else {
      const { resumeId } = get();
      if (resumeId) {
        wsService.send(`/app/resume/${resumeId}/operation`, op);
      }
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
