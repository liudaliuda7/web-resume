import {
  MeasuredAtom,
  PlacedAtom,
  PageSlot,
  PaginationResult,
  PaginationOptions,
  DEFAULT_PAGINATION_OPTIONS,
} from './types';

interface PageBuilder {
  atoms: PlacedAtom[];
  usedHeight: number;
}

function createPageBuilder(): PageBuilder {
  return { atoms: [], usedHeight: 0 };
}

function canFit(page: PageBuilder, atomHeight: number, gap: number, pageHeight: number): boolean {
  const neededGap = page.atoms.length > 0 ? gap : 0;
  return page.usedHeight + neededGap + atomHeight <= pageHeight;
}

function placeAtom(page: PageBuilder, atom: MeasuredAtom, gap: number): void {
  const yOffset = page.atoms.length > 0 ? page.usedHeight + gap : 0;
  page.atoms.push({
    atom,
    yOffset,
    adjustedSpacing: gap,
  });
  page.usedHeight = yOffset + atom.measuredHeight;
}

function findKeepWithNextChain(atoms: MeasuredAtom[], startIdx: number): number {
  let end = startIdx;
  while (end < atoms.length - 1 && atoms[end].keepWithNext) {
    end++;
  }
  return end;
}

function chainHeight(atoms: MeasuredAtom[], from: number, to: number, gap: number): number {
  let h = 0;
  for (let i = from; i <= to; i++) {
    if (i > from) h += gap;
    h += atoms[i].measuredHeight;
  }
  return h;
}

function countGroupAtomsOnPage(page: PageBuilder, groupId: string): number {
  return page.atoms.filter((pa) => pa.atom.groupId === groupId).length;
}

function wouldViolateOrphan(
  page: PageBuilder,
  atom: MeasuredAtom,
  remainingInGroup: number,
  options: PaginationOptions
): boolean {
  if (remainingInGroup <= 0) return false;
  const onPage = countGroupAtomsOnPage(page, atom.groupId);
  if (onPage === 0) return false;
  return remainingInGroup < options.widowOrphanMin;
}

function wouldViolateWidow(
  page: PageBuilder,
  atom: MeasuredAtom,
  totalGroupAtoms: number,
  options: PaginationOptions
): boolean {
  const onPage = countGroupAtomsOnPage(page, atom.groupId);
  if (onPage > 0) return false;
  return totalGroupAtoms > options.widowOrphanMin && totalGroupAtoms - 1 < options.widowOrphanMin;
}

function countRemainingInGroup(atoms: MeasuredAtom[], currentIdx: number): number {
  const groupId = atoms[currentIdx].groupId;
  let count = 0;
  for (let i = currentIdx + 1; i < atoms.length; i++) {
    if (atoms[i].groupId === groupId) count++;
    else break;
  }
  return count;
}

function countTotalInGroup(atoms: MeasuredAtom[], groupId: string): number {
  return atoms.filter((a) => a.groupId === groupId).length;
}

export function paginate(
  atoms: MeasuredAtom[],
  options: Partial<PaginationOptions> = {}
): PaginationResult {
  const opts: PaginationOptions = { ...DEFAULT_PAGINATION_OPTIONS, ...options };
  const { pageContentHeight, baseAtomGap, minSpacingFactor } = opts;

  if (atoms.length === 0) {
    return { pages: [{ pageIndex: 0, atoms: [], contentHeight: 0, spacingFactor: 1, remainingSpace: pageContentHeight }], totalPages: 1 };
  }

  const pages: PageBuilder[] = [createPageBuilder()];
  let currentPageIdx = 0;

  function currentPage(): PageBuilder {
    return pages[currentPageIdx];
  }

  function startNewPage(): void {
    pages.push(createPageBuilder());
    currentPageIdx++;
  }

  let i = 0;
  while (i < atoms.length) {
    const atom = atoms[i];
    const gap = currentPage().atoms.length > 0 ? baseAtomGap : 0;

    if (atom.keepWithNext) {
      const chainEnd = findKeepWithNextChain(atoms, i);
      const totalChainH = chainHeight(atoms, i, chainEnd, baseAtomGap);

      if (canFit(currentPage(), totalChainH, gap, pageContentHeight)) {
        for (let j = i; j <= chainEnd; j++) {
          const g = currentPage().atoms.length > 0 ? baseAtomGap : 0;
          placeAtom(currentPage(), atoms[j], g);
        }
        i = chainEnd + 1;
        continue;
      }

      const compressedH = totalChainH * minSpacingFactor;
      const availableWithGap = pageContentHeight - currentPage().usedHeight - gap;
      if (compressedH <= availableWithGap && currentPage().atoms.length > 0) {
        startNewPage();
      } else if (currentPage().atoms.length > 0) {
        startNewPage();
      }

      for (let j = i; j <= chainEnd; j++) {
        const g = currentPage().atoms.length > 0 ? baseAtomGap : 0;
        if (!canFit(currentPage(), atoms[j].measuredHeight, g, pageContentHeight)) {
          startNewPage();
        }
        placeAtom(currentPage(), atoms[j], currentPage().atoms.length > 0 ? baseAtomGap : 0);
      }
      i = chainEnd + 1;
      continue;
    }

    if (canFit(currentPage(), atom.measuredHeight, gap, pageContentHeight)) {
      const remainingInGroup = countRemainingInGroup(atoms, i);
      const totalInGroup = countTotalInGroup(atoms, atom.groupId);

      // Orphan check: too few items would remain on current page after break
      if (
        remainingInGroup > 0 &&
        remainingInGroup < opts.widowOrphanMin &&
        !canFit(currentPage(), chainHeight(atoms, i, i + remainingInGroup, baseAtomGap), gap, pageContentHeight)
      ) {
        const onPage = countGroupAtomsOnPage(currentPage(), atom.groupId);
        if (onPage >= opts.widowOrphanMin) {
          startNewPage();
          placeAtom(currentPage(), atom, 0);
          i++;
          continue;
        }
      }

      // Widow check: if placing this atom starts a new group on this page
      // but only 1 item would land here before a page break, push to next page
      if (wouldViolateWidow(currentPage(), atom, totalInGroup, opts)) {
        const fitsAll = canFit(currentPage(), chainHeight(atoms, i, i + totalInGroup - 1, baseAtomGap), gap, pageContentHeight);
        if (!fitsAll && currentPage().atoms.length > 0) {
          startNewPage();
          placeAtom(currentPage(), atom, 0);
          i++;
          continue;
        }
      }

      placeAtom(currentPage(), atom, gap);
      i++;
      continue;
    }

    const compressedGap = baseAtomGap * minSpacingFactor;
    const compressedAvailable = pageContentHeight - currentPage().usedHeight * minSpacingFactor;
    if (atom.measuredHeight + compressedGap <= compressedAvailable && currentPage().atoms.length > 0) {
      placeAtom(currentPage(), atom, gap);
      i++;
      continue;
    }

    startNewPage();
    placeAtom(currentPage(), atom, 0);
    i++;
  }

  const result: PageSlot[] = pages.map((page, idx) => ({
    pageIndex: idx,
    atoms: page.atoms,
    contentHeight: page.usedHeight,
    spacingFactor: 1.0,
    remainingSpace: pageContentHeight - page.usedHeight,
  }));

  return { pages: result, totalPages: result.length };
}
