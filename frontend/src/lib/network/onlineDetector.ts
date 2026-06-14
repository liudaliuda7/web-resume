import { useNetworkStore } from '@/store/useNetworkStore';

let heartbeatInterval: ReturnType<typeof setInterval> | null = null;

export function startOnlineDetector(): () => void {
  const handleOnline = () => useNetworkStore.getState().setOnline(true);
  const handleOffline = () => useNetworkStore.getState().setOnline(false);

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  heartbeatInterval = setInterval(async () => {
    try {
      const resp = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-store',
      });
      useNetworkStore.getState().setOnline(resp.ok);
    } catch {
      useNetworkStore.getState().setOnline(false);
    }
  }, 30000);

  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    if (heartbeatInterval) {
      clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    }
  };
}
