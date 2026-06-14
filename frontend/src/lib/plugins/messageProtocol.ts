export type SandboxMessageType =
  | 'plugin:ready'
  | 'plugin:request'
  | 'plugin:response'
  | 'plugin:error'
  | 'plugin:notify';

export type SandboxRequestMethod =
  | 'getResumeData'
  | 'getResumeBlocks'
  | 'getAuthStatus'
  | 'requestOAuth'
  | 'getSettings'
  | 'updateSettings'
  | 'submitResume'
  | 'sendToExtension';

export interface SandboxMessage {
  source: 'plugin-sandbox' | 'plugin-host';
  type: SandboxMessageType;
  requestId: string;
  pluginId: string;
  method?: SandboxRequestMethod;
  payload?: unknown;
  error?: string;
}

export interface SubmitResumePayload {
  resumeId: number;
  jobUrl?: string;
  coverLetter?: string;
  format: 'pdf' | 'json';
  locale?: string;
}

export interface NotifyPayload {
  message: string;
  severity: 'info' | 'success' | 'warning' | 'error';
}

export function createRequestMessage(
  pluginId: string,
  method: SandboxRequestMethod,
  payload?: unknown
): SandboxMessage {
  return {
    source: 'plugin-sandbox',
    type: 'plugin:request',
    requestId: crypto.randomUUID(),
    pluginId,
    method,
    payload,
  };
}

export function createResponseMessage(
  pluginId: string,
  requestId: string,
  payload?: unknown
): SandboxMessage {
  return {
    source: 'plugin-host',
    type: 'plugin:response',
    requestId,
    pluginId,
    payload,
  };
}

export function createErrorMessage(
  pluginId: string,
  requestId: string,
  error: string
): SandboxMessage {
  return {
    source: 'plugin-host',
    type: 'plugin:error',
    requestId,
    pluginId,
    error,
  };
}

export function isValidSandboxMessage(data: unknown): data is SandboxMessage {
  if (typeof data !== 'object' || data === null) return false;
  const msg = data as Record<string, unknown>;
  return (
    (msg.source === 'plugin-sandbox' || msg.source === 'plugin-host') &&
    typeof msg.type === 'string' &&
    typeof msg.requestId === 'string' &&
    typeof msg.pluginId === 'string'
  );
}
