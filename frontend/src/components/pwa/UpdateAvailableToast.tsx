'use client';

import { useState, useEffect } from 'react';
import { Snackbar, Button } from '@mui/material';
import { SystemUpdate } from '@mui/icons-material';

export function UpdateAvailableToast() {
  const [showUpdate, setShowUpdate] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.ready.then((reg) => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            setShowUpdate(true);
          }
        });
      });
    });
  }, []);

  const handleUpdate = () => {
    window.location.reload();
  };

  return (
    <Snackbar
      open={showUpdate}
      message="A new version is available"
      action={
        <Button
          color="primary"
          size="small"
          startIcon={<SystemUpdate />}
          onClick={handleUpdate}
        >
          Update
        </Button>
      }
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
    />
  );
}
