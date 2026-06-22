'use client';

import { useRef, useState, useEffect, useCallback, useDeferredValue } from 'react';
import { ResumeBlock } from '@/types/blocks';
import { TemplateConfig } from '@/types/template';
import { PaginationAtom, MeasuredAtom, PaginationResult, PaginationOptions, TypographyConfig, DEFAULT_TYPOGRAPHY, DEFAULT_PAGINATION_OPTIONS, computePageContentHeight } from '@/lib/typesetting/types';
import { decomposeBlocks } from '@/lib/typesetting/atoms';
import { paginate } from '@/lib/typesetting/paginate';
import { optimizeSpacing } from '@/lib/typesetting/spacing';
import { measureAtomElements } from '@/lib/typesetting/measure';

interface UsePaginationReturn {
  paginationResult: PaginationResult;
  atoms: PaginationAtom[];
  measureRef: React.MutableRefObject<HTMLDivElement | null>;
  isReady: boolean;
}

const DEBOUNCE_MS = 150;

export function usePagination(
  blocks: ResumeBlock[],
  config: TemplateConfig,
  typography?: TypographyConfig
): UsePaginationReturn {
  const typo = typography || DEFAULT_TYPOGRAPHY;
  const measureRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [result, setResult] = useState<PaginationResult>({
    pages: [{ pageIndex: 0, atoms: [], contentHeight: 0, spacingFactor: 1, remainingSpace: 1000 }],
    totalPages: 1,
  });
  const [isReady, setIsReady] = useState(false);

  const atoms = decomposeBlocks(blocks);
  const deferredAtoms = useDeferredValue(atoms);

  const runPagination = useCallback(() => {
    if (!measureRef.current) return;

    const measured = measureAtomElements(measureRef.current, deferredAtoms);
    const pageContentHeight = computePageContentHeight(typo.margins);
    const options: Partial<PaginationOptions> = {
      ...DEFAULT_PAGINATION_OPTIONS,
      pageContentHeight,
      baseAtomGap: typo.sectionSpacing,
      widowOrphanMin: typo.widowOrphanLines,
    };

    let paginationResult = paginate(measured, options);
    if (typo.adaptiveSpacing) {
      paginationResult = optimizeSpacing(paginationResult, options);
    }

    setResult(paginationResult);
    setIsReady(true);
  }, [deferredAtoms, typo]);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(runPagination, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [runPagination]);

  return { paginationResult: result, atoms, measureRef, isReady };
}
