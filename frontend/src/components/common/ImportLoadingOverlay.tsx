'use client';

import { LinearProgress } from '@mui/material';

interface ImportLoadingOverlayProps {
  open: boolean;
  stage?: string;
}

export function ImportLoadingOverlay({ open, stage }: ImportLoadingOverlayProps) {
  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 16,
          padding: '40px 48px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          minWidth: 320,
        }}
      >
        <div style={{ width: '100%', maxWidth: 240 }}>
          <LinearProgress />
        </div>
        <span
          style={{
            fontSize: 15,
            color: '#555',
            textAlign: 'center',
            lineHeight: 1.4,
          }}
        >
          {stage || '正在导入 PDF...'}
        </span>
        <span
          style={{
            fontSize: 12,
            color: '#999',
          }}
        >
          文件较大时可能需要 10-30 秒
        </span>
      </div>
    </div>
  );
}
