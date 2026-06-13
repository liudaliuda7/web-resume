import { ResumeBlock, Localizable } from '@/types/blocks';
import { TextSection } from './sections/TextSection';
import { TimelineSection } from './sections/TimelineSection';
import { TagCloudSection } from './sections/TagCloudSection';
import { ListSection } from './sections/ListSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { CertificatesSection } from './sections/CertificatesSection';

interface Props {
  block: ResumeBlock;
}

export function BlockRenderer({ block }: Props) {
  switch (block.type) {
    case 'header':
      return null;
    case 'text':
      return <TextSection label={block.label} content={block.data.content} />;
    case 'timeline':
      return <TimelineSection label={block.label} entries={block.data.entries} variant={block.data.variant} />;
    case 'tagCloud':
      return <TagCloudSection label={block.label} categories={block.data.categories} />;
    case 'list':
      return <ListSection label={block.label} items={block.data.items} />;
    case 'projects':
      return <ProjectsSection label={block.label} entries={block.data.entries} />;
    case 'certificates':
      return <CertificatesSection label={block.label} entries={block.data.entries} />;
    default:
      return null;
  }
}
