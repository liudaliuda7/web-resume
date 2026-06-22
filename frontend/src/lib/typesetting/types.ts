export type AtomType =
  | 'header'
  | 'sectionHeading'
  | 'timelineEntry'
  | 'textParagraph'
  | 'tagGroup'
  | 'listItem'
  | 'projectEntry'
  | 'certificateEntry';

export interface PaginationAtom {
  id: string;
  blockId: string;
  type: AtomType;
  data: unknown;
  keepWithNext: boolean;
  keepWithPrevious: boolean;
  groupId: string;
  minOrphans: number;
  minWidows: number;
}

export interface MeasuredAtom extends PaginationAtom {
  measuredHeight: number;
}

export interface PlacedAtom {
  atom: MeasuredAtom;
  yOffset: number;
  adjustedSpacing: number;
}

export interface PageSlot {
  pageIndex: number;
  atoms: PlacedAtom[];
  contentHeight: number;
  spacingFactor: number;
  remainingSpace: number;
}

export interface PaginationResult {
  pages: PageSlot[];
  totalPages: number;
}

export interface PaginationOptions {
  pageContentHeight: number;
  baseAtomGap: number;
  minSpacingFactor: number;
  maxSpacingFactor: number;
  underfullThreshold: number;
  widowOrphanMin: number;
}

export interface TypographyConfig {
  lineHeight: number;
  paragraphSpacing: number;
  sectionSpacing: number;
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  adaptiveSpacing: boolean;
  widowOrphanLines: number;
}

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  lineHeight: 1.4,
  paragraphSpacing: 6,
  sectionSpacing: 14,
  margins: { top: 15, bottom: 15, left: 15, right: 15 },
  adaptiveSpacing: true,
  widowOrphanLines: 2,
};

export const DEFAULT_PAGINATION_OPTIONS: PaginationOptions = {
  pageContentHeight: 1123 - 2 * (15 * 3.78),
  baseAtomGap: 0,
  minSpacingFactor: 0.92,
  maxSpacingFactor: 1.08,
  underfullThreshold: 0.85,
  widowOrphanMin: 2,
};

export function computePageContentHeight(margins: { top: number; bottom: number }): number {
  const mmToPx = 3.7795;
  return 1123 - (margins.top + margins.bottom) * mmToPx;
}
