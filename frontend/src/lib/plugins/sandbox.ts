import { PluginManifest } from '@/types/plugin';
import {
  SandboxMessage,
  SandboxRequestMethod,
  isValidSandboxMessage,
  createResponseMessage,
  createErrorMessage,
} from './messageProtocol';
import { checkPermission } from './permissionGuard';

export interface SandboxInstance {
  pluginId: string;
  iframe: HTMLIFrameElement;
  destroy: () => void;
}

type RequestHandler = (
  pluginId: string,
  method: SandboxRequestMethod,
  payload: unknown
) => Promise<unknown>;

const API_TIMEOUT_MS = 30_000;
const EXTENSION_TIMEOUT_MS = 120_000;

export function createPluginSandbox(
  manifest: PluginManifest,
  container: HTMLElement,
  onRequest: RequestHandler
): SandboxInstance {
  const iframe = document.createElement('iframe');
  iframe.sandbox.add('allow-scripts');
  iframe.style.display = 'none';
  iframe.setAttribute('data-plugin-id', manifest.id);

  const handleMessage = async (event: MessageEvent) => {
    if (event.source !== iframe.contentWindow) return;
    if (!isValidSandboxMessage(event.data)) return;

    const msg = event.data as SandboxMessage;
    if (msg.source !== 'plugin-sandbox') return;
    if (msg.pluginId !== manifest.id) return;

    if (msg.type === 'plugin:request' && msg.method) {
      const { allowed, missingPermissions } = checkPermission(manifest, msg.method);
      if (!allowed) {
        const errorMsg = createErrorMessage(
          manifest.id,
          msg.requestId,
          `Permission denied: missing ${missingPermissions.join(', ')}`
        );
        iframe.contentWindow?.postMessage(errorMsg, '*');
        return;
      }

      const timeoutMs = msg.method === 'sendToExtension'
        ? EXTENSION_TIMEOUT_MS
        : API_TIMEOUT_MS;

      try {
        const result = await Promise.race([
          onRequest(manifest.id, msg.method, msg.payload),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Plugin request timed out')), timeoutMs)
          ),
        ]);
        const response = createResponseMessage(manifest.id, msg.requestId, result);
        iframe.contentWindow?.postMessage(response, '*');
      } catch (err) {
        const errorMsg = createErrorMessage(
          manifest.id,
          msg.requestId,
          err instanceof Error ? err.message : 'Unknown error'
        );
        iframe.contentWindow?.postMessage(errorMsg, '*');
      }
    }
  };

  window.addEventListener('message', handleMessage);
  container.appendChild(iframe);

  return {
    pluginId: manifest.id,
    iframe,
    destroy: () => {
      window.removeEventListener('message', handleMessage);
      iframe.remove();
    },
  };
}
