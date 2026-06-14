'use client';

import { useEffect, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import { muiTheme } from '@/theme/muiTheme';
import { AuthProvider } from '@/context/AuthContext';
import { initDatabase } from '@/lib/sqlite';
import { runMigrations } from '@/lib/sqlite/schema';
import { startPersistenceSubscriber } from '@/lib/persistence/persistenceSubscriber';
import { startOnlineDetector } from '@/lib/network/onlineDetector';
import { startSyncManager } from '@/lib/sync/syncManager';
import { restoreLamportClock } from '@/lib/sync/operationPipeline';
import { registerServiceWorker } from '@/lib/sw/register';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { UpdateAvailableToast } from '@/components/pwa/UpdateAvailableToast';

export function Providers({ children }: { children: React.ReactNode }) {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    let cleanupPersistence: (() => void) | undefined;
    let cleanupNetwork: (() => void) | undefined;
    let cleanupSync: (() => void) | undefined;

    initDatabase()
      .then(() => {
        runMigrations();
        restoreLamportClock();
        cleanupPersistence = startPersistenceSubscriber();
        cleanupNetwork = startOnlineDetector();
        cleanupSync = startSyncManager();
        registerServiceWorker();
        setDbReady(true);
      })
      .catch((err) => {
        console.error('[PWA] SQLite init failed, proceeding without local DB:', err);
        setDbReady(true);
      });

    return () => {
      cleanupPersistence?.();
      cleanupNetwork?.();
      cleanupSync?.();
    };
  }, []);

  if (!dbReady) {
    return (
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <AuthProvider>{children}</AuthProvider>
      <InstallPrompt />
      <UpdateAvailableToast />
    </ThemeProvider>
  );
}
