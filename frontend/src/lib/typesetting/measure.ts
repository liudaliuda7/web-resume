import { PaginationAtom, MeasuredAtom } from './types';

export interface MeasurementRequest {
  atoms: PaginationAtom[];
  containerWidth: number;
  cssVars: Record<string, string>;
}

export function createMeasurementStyles(cssVars: Record<string, string>): React.CSSProperties {
  return {
    position: 'absolute',
    visibility: 'hidden',
    overflow: 'hidden',
    top: '-9999px',
    left: '-9999px',
    ...cssVars,
  } as React.CSSProperties;
}

export function measureAtomElements(
  container: HTMLElement,
  atoms: PaginationAtom[]
): MeasuredAtom[] {
  const children = container.querySelectorAll('[data-atom-id]');
  const heightMap = new Map<string, number>();

  children.forEach((child) => {
    const atomId = child.getAttribute('data-atom-id');
    if (atomId) {
      heightMap.set(atomId, (child as HTMLElement).getBoundingClientRect().height);
    }
  });

  return atoms.map((atom) => ({
    ...atom,
    measuredHeight: heightMap.get(atom.id) || 0,
  }));
}
