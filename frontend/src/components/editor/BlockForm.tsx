'use client';

import { ResumeBlock } from '@/types/blocks';
import { HeaderBlockForm } from './blocks/HeaderBlockForm';
import { TextBlockForm } from './blocks/TextBlockForm';
import { TimelineBlockForm } from './blocks/TimelineBlockForm';
import { TagCloudBlockForm } from './blocks/TagCloudBlockForm';
import { ListBlockForm } from './blocks/ListBlockForm';
import { ProjectsBlockForm } from './blocks/ProjectsBlockForm';
import { CertificatesBlockForm } from './blocks/CertificatesBlockForm';

interface Props {
  block: ResumeBlock;
}

export function BlockForm({ block }: Props) {
  switch (block.type) {
    case 'header':
      return <HeaderBlockForm blockId={block.id} data={block.data} />;
    case 'text':
      return <TextBlockForm blockId={block.id} data={block.data} />;
    case 'timeline':
      return <TimelineBlockForm blockId={block.id} data={block.data} />;
    case 'tagCloud':
      return <TagCloudBlockForm blockId={block.id} data={block.data} />;
    case 'list':
      return <ListBlockForm blockId={block.id} data={block.data} />;
    case 'projects':
      return <ProjectsBlockForm blockId={block.id} data={block.data} />;
    case 'certificates':
      return <CertificatesBlockForm blockId={block.id} data={block.data} />;
    default:
      return null;
  }
}
