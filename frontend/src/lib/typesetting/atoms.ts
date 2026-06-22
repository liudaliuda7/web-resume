import { ResumeBlock, HeaderBlock, TextBlock, TimelineBlock, TagCloudBlock, ListBlock, ProjectsBlock, CertificatesBlock } from '@/types/blocks';
import { PaginationAtom } from './types';

let atomCounter = 0;
function nextId(): string {
  return `atom_${++atomCounter}`;
}

export function resetAtomCounter(): void {
  atomCounter = 0;
}

function decomposeHeader(block: HeaderBlock): PaginationAtom[] {
  return [{
    id: nextId(),
    blockId: block.id,
    type: 'header',
    data: block.data,
    keepWithNext: false,
    keepWithPrevious: false,
    groupId: block.id,
    minOrphans: 1,
    minWidows: 1,
  }];
}

function decomposeText(block: TextBlock): PaginationAtom[] {
  const atoms: PaginationAtom[] = [];
  const groupId = block.id;

  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'sectionHeading',
    data: { label: block.label },
    keepWithNext: true,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  // Pass raw Localizable content — TextParagraphAtom resolves
  // locale and splits into paragraphs at render time so switching
  // locale updates the displayed text.
  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'textParagraph',
    data: { content: block.data.content },
    keepWithNext: false,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  return atoms;
}

function decomposeTimeline(block: TimelineBlock): PaginationAtom[] {
  const atoms: PaginationAtom[] = [];
  const groupId = block.id;

  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'sectionHeading',
    data: { label: block.label },
    keepWithNext: true,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  block.data.entries.forEach((entry) => {
    atoms.push({
      id: nextId(),
      blockId: block.id,
      type: 'timelineEntry',
      data: entry,
      keepWithNext: false,
      keepWithPrevious: false,
      groupId,
      minOrphans: 2,
      minWidows: 2,
    });
  });

  return atoms;
}

function decomposeTagCloud(block: TagCloudBlock): PaginationAtom[] {
  const atoms: PaginationAtom[] = [];
  const groupId = block.id;

  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'sectionHeading',
    data: { label: block.label },
    keepWithNext: true,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  block.data.categories.forEach((category) => {
    atoms.push({
      id: nextId(),
      blockId: block.id,
      type: 'tagGroup',
      data: category,
      keepWithNext: false,
      keepWithPrevious: false,
      groupId,
      minOrphans: 2,
      minWidows: 2,
    });
  });

  return atoms;
}

function decomposeList(block: ListBlock): PaginationAtom[] {
  const atoms: PaginationAtom[] = [];
  const groupId = block.id;

  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'sectionHeading',
    data: { label: block.label },
    keepWithNext: true,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  block.data.items.forEach((item) => {
    atoms.push({
      id: nextId(),
      blockId: block.id,
      type: 'listItem',
      data: item,
      keepWithNext: false,
      keepWithPrevious: false,
      groupId,
      minOrphans: 2,
      minWidows: 2,
    });
  });

  return atoms;
}

function decomposeProjects(block: ProjectsBlock): PaginationAtom[] {
  const atoms: PaginationAtom[] = [];
  const groupId = block.id;

  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'sectionHeading',
    data: { label: block.label },
    keepWithNext: true,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  block.data.entries.forEach((entry) => {
    atoms.push({
      id: nextId(),
      blockId: block.id,
      type: 'projectEntry',
      data: entry,
      keepWithNext: false,
      keepWithPrevious: false,
      groupId,
      minOrphans: 2,
      minWidows: 2,
    });
  });

  return atoms;
}

function decomposeCertificates(block: CertificatesBlock): PaginationAtom[] {
  const atoms: PaginationAtom[] = [];
  const groupId = block.id;

  atoms.push({
    id: nextId(),
    blockId: block.id,
    type: 'sectionHeading',
    data: { label: block.label },
    keepWithNext: true,
    keepWithPrevious: false,
    groupId,
    minOrphans: 1,
    minWidows: 1,
  });

  block.data.entries.forEach((entry) => {
    atoms.push({
      id: nextId(),
      blockId: block.id,
      type: 'certificateEntry',
      data: entry,
      keepWithNext: false,
      keepWithPrevious: false,
      groupId,
      minOrphans: 2,
      minWidows: 2,
    });
  });

  return atoms;
}

export function decomposeBlocks(blocks: ResumeBlock[]): PaginationAtom[] {
  resetAtomCounter();
  const visibleBlocks = blocks
    .filter((b) => b.visible)
    .sort((a, b) => a.order - b.order);

  const atoms: PaginationAtom[] = [];

  for (const block of visibleBlocks) {
    switch (block.type) {
      case 'header':
        atoms.push(...decomposeHeader(block));
        break;
      case 'text':
        atoms.push(...decomposeText(block));
        break;
      case 'timeline':
        atoms.push(...decomposeTimeline(block));
        break;
      case 'tagCloud':
        atoms.push(...decomposeTagCloud(block));
        break;
      case 'list':
        atoms.push(...decomposeList(block));
        break;
      case 'projects':
        atoms.push(...decomposeProjects(block));
        break;
      case 'certificates':
        atoms.push(...decomposeCertificates(block));
        break;
    }
  }

  return atoms;
}
