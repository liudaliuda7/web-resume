export const EXTENSION_ID = 'web-resume-extension';
export const APP_SOURCE = 'web-resume-app';

export function createExtensionResponse(requestId: string, payload?: unknown, error?: string) {
  return {
    source: EXTENSION_ID,
    type: error ? 'extension:error' : 'extension:response',
    requestId,
    payload,
    error,
  };
}

export function createExtensionEvent(action: string, data: unknown) {
  return {
    source: EXTENSION_ID,
    type: 'extension:event',
    requestId: '',
    payload: { action, data },
  };
}
