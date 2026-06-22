'use client';

import { useResumeStore } from '@/store/useResumeStore';
import { usePagination } from '@/hooks/usePagination';
import { DEFAULT_TYPOGRAPHY, TypographyConfig } from '@/lib/typesetting/types';
import { MeasurementContainer } from './MeasurementContainer';
import { A4PageSlot } from './A4PageSlot';
import { PageContent } from './PageContent';

interface Props {
  typography?: TypographyConfig;
}

export function PaginatedPreview({ typography }: Props) {
  const data = useResumeStore((s) => s.data);
  const config = useResumeStore((s) => s.templateConfig);
  const typo = typography || DEFAULT_TYPOGRAPHY;

  const { paginationResult, atoms, measureRef, isReady } = usePagination(
    data.blocks,
    config,
    typo
  );

  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", Georgia, serif`,
    '--font-body': `${config.font.bodySize}pt`,
    '--line-height': String(typo.lineHeight),
  } as React.CSSProperties;

  return (
    <div style={cssVars}>
      <MeasurementContainer measureRef={measureRef} atoms={atoms} config={config} typography={typo} />
      {paginationResult.pages.map((page) => (
        <A4PageSlot
          key={page.pageIndex}
          pageIndex={page.pageIndex}
          totalPages={paginationResult.totalPages}
          spacingFactor={page.spacingFactor}
          typography={typo}
        >
          <PageContent placedAtoms={page.atoms} />
        </A4PageSlot>
      ))}
    </div>
  );
}
