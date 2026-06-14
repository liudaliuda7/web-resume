import { EXTENSION_ID } from '../shared/messaging';

const APP_SOURCE = 'web-resume-app';

window.addEventListener('message', async (event) => {
  if (event.source !== window) return;
  if (event.data?.source !== APP_SOURCE) return;

  const { type, requestId, action, payload } = event.data;

  if (type === 'ping') {
    window.postMessage({ source: EXTENSION_ID, type: 'pong', requestId: 'pong' }, '*');
    return;
  }

  if (type === 'extension:request') {
    try {
      const response = await chrome.runtime.sendMessage({ type: action, payload, requestId });
      window.postMessage({
        source: EXTENSION_ID,
        type: 'extension:response',
        requestId,
        payload: response,
      }, '*');
    } catch (err: any) {
      window.postMessage({
        source: EXTENSION_ID,
        type: 'extension:response',
        requestId,
        error: err?.message || 'Extension communication failed',
      }, '*');
    }
  }
});

window.postMessage({ source: EXTENSION_ID, type: 'extension:connected' }, '*');
console.log('[WebResume Extension] Bridge connected to web app');
