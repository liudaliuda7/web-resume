// @ts-nocheck
// This file is compiled by next-pwa's Workbox integration, not by the main TypeScript build.
// Service Worker types (ServiceWorkerGlobalScope, ExtendableEvent) are available at runtime.

const sw = self;

sw.addEventListener('sync', (event) => {
  if (event.tag === 'sync-operations') {
    event.waitUntil(syncPendingOperations());
  }
});

sw.addEventListener('message', (event) => {
  if (event.data?.type === 'SYNC_NOW') {
    syncPendingOperations();
  }
});

async function syncPendingOperations() {
  const clients = await sw.clients.matchAll({ type: 'window' });

  for (const client of clients) {
    client.postMessage({ type: 'TRIGGER_SYNC' });
  }
}

export {};
