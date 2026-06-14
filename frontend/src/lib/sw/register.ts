let registration: ServiceWorkerRegistration | null = null;

export function getRegistration(): ServiceWorkerRegistration | null {
  return registration;
}

export async function registerServiceWorker(): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  try {
    registration = await navigator.serviceWorker.ready;

    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'TRIGGER_SYNC') {
        window.dispatchEvent(new CustomEvent('sw-trigger-sync'));
      }
    });
  } catch (err) {
    console.error('[SW] Registration failed:', err);
  }
}

export async function requestBackgroundSync(): Promise<void> {
  if (!registration) return;

  if ('sync' in registration) {
    try {
      await (registration as any).sync.register('sync-operations');
    } catch {
      // Background Sync not supported
    }
  }
}
