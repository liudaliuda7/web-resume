import { PageSlot, PaginationResult, PaginationOptions, DEFAULT_PAGINATION_OPTIONS } from './types';

export function optimizeSpacing(
  result: PaginationResult,
  options: Partial<PaginationOptions> = {}
): PaginationResult {
  const opts = { ...DEFAULT_PAGINATION_OPTIONS, ...options };
  const { pageContentHeight, minSpacingFactor, maxSpacingFactor, underfullThreshold } = opts;

  const optimizedPages: PageSlot[] = result.pages.map((page, idx) => {
    if (page.atoms.length <= 1) return page;

    const fillRatio = page.contentHeight / pageContentHeight;
    const isLastPage = idx === result.totalPages - 1;
    const nextPageHasContent = idx < result.totalPages - 1 && result.pages[idx + 1].atoms.length > 0;

    let spacingFactor = 1.0;

    if (fillRatio < underfullThreshold && nextPageHasContent) {
      const targetHeight = pageContentHeight * 0.95;
      const gapCount = page.atoms.length - 1;
      if (gapCount > 0) {
        const totalAtomHeight = page.atoms.reduce((sum, pa) => sum + pa.atom.measuredHeight, 0);
        const currentGapTotal = page.contentHeight - totalAtomHeight;
        const neededGapTotal = targetHeight - totalAtomHeight;
        if (currentGapTotal > 0) {
          spacingFactor = Math.min(maxSpacingFactor, neededGapTotal / currentGapTotal);
        } else {
          spacingFactor = maxSpacingFactor;
        }
      }
    } else if (fillRatio > 1.0) {
      spacingFactor = Math.max(minSpacingFactor, pageContentHeight / page.contentHeight);
    }

    if (spacingFactor === 1.0) return page;

    let yOffset = 0;
    const adjustedAtoms = page.atoms.map((pa, atomIdx) => {
      const adjustedGap = atomIdx > 0 ? pa.adjustedSpacing * spacingFactor : 0;
      const newYOffset = atomIdx === 0 ? 0 : yOffset + adjustedGap;
      yOffset = newYOffset + pa.atom.measuredHeight;
      return {
        ...pa,
        yOffset: newYOffset,
        adjustedSpacing: adjustedGap,
      };
    });

    return {
      ...page,
      atoms: adjustedAtoms,
      contentHeight: yOffset,
      spacingFactor,
      remainingSpace: pageContentHeight - yOffset,
    };
  });

  return { pages: optimizedPages, totalPages: optimizedPages.length };
}
