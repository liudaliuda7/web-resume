'use client';

import { TypographyConfig, DEFAULT_TYPOGRAPHY } from '@/lib/typesetting/types';

interface Props {
  pageIndex: number;
  totalPages: number;
  spacingFactor: number;
  typography?: TypographyConfig;
  children: React.ReactNode;
}

export function A4PageSlot({ pageIndex, totalPages, spacingFactor, typography, children }: Props) {
  const typo = typography || DEFAULT_TYPOGRAPHY;
  const mmToPx = 3.7795;

  return (
    <div
      className="a4-page-slot"
      style={{
        width: 794,
        height: 1123,
        position: 'relative',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        marginBottom: pageIndex < totalPages - 1 ? 24 : 0,
      }}
    >
      <div style={{
        position: 'absolute',
        top: typo.margins.top * mmToPx,
        left: typo.margins.left * mmToPx,
        right: typo.margins.right * mmToPx,
        bottom: typo.margins.bottom * mmToPx,
        '--spacing-factor': String(spacingFactor),
      } as React.CSSProperties}>
        {children}
      </div>
      {totalPages > 1 && (
        <div style={{
          position: 'absolute',
          bottom: 8,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: '8pt',
          color: '#9CA3AF',
          pointerEvents: 'none',
        }}>
          {pageIndex + 1} / {totalPages}
        </div>
      )}
    </div>
  );
}
