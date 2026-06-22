'use client';

import { PlacedAtom } from '@/lib/typesetting/types';
import { AtomRenderer } from './atoms/AtomRenderer';

interface Props {
  placedAtoms: PlacedAtom[];
}

export function PageContent({ placedAtoms }: Props) {
  return (
    <>
      {placedAtoms.map((pa) => (
        <div
          key={pa.atom.id}
          style={{
            position: 'absolute',
            top: pa.yOffset,
            left: 0,
            right: 0,
          }}
        >
          <AtomRenderer atom={pa.atom} />
        </div>
      ))}
    </>
  );
}
