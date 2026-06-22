'use client';

import { forwardRef, Ref, RefObject, useCallback } from 'react';
import { PaginationAtom } from '@/lib/typesetting/types';
import { TemplateConfig } from '@/types/template';
import { TypographyConfig, DEFAULT_TYPOGRAPHY } from '@/lib/typesetting/types';
import { AtomRenderer } from './atoms/AtomRenderer';

interface Props {
  atoms: PaginationAtom[];
  config: TemplateConfig;
  typography?: TypographyConfig;
  measureRef?: React.MutableRefObject<HTMLDivElement | null>;
}

export function MeasurementContainer({ atoms, config, typography, measureRef }: Props) {
  const typo = typography || DEFAULT_TYPOGRAPHY;
  const mmToPx = 3.7795;
  const contentWidth = 794 - (typo.margins.left + typo.margins.right) * mmToPx;

  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", Georgia, serif`,
    '--font-body': `${config.font.bodySize}pt`,
    '--line-height': String(typo.lineHeight),
  } as React.CSSProperties;

  const refCallback = useCallback((node: HTMLDivElement | null) => {
    if (measureRef) {
      measureRef.current = node;
    }
  }, [measureRef]);

  return (
    <div
      ref={refCallback}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: '-99999px',
        left: '-99999px',
        visibility: 'hidden',
        width: contentWidth,
        overflow: 'hidden',
        ...cssVars,
        fontFamily: 'var(--font-family)',
        fontSize: 'var(--font-body)',
        lineHeight: 'var(--line-height)',
        color: 'var(--color-text)',
      }}
    >
      {atoms.map((atom) => (
        <div key={atom.id} data-atom-id={atom.id}>
          <AtomRenderer atom={atom} />
        </div>
      ))}
    </div>
  );
}
