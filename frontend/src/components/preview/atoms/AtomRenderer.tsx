import { PaginationAtom } from '@/lib/typesetting/types';
import { HeaderBlockData, TimelineEntry, TagCloudCategory, ListItem, ProjectEntry, CertificateEntry, Localizable } from '@/types/blocks';
import { HeaderAtom } from './HeaderAtom';
import { SectionHeadingAtom } from './SectionHeadingAtom';
import { TimelineEntryAtom } from './TimelineEntryAtom';
import { TextParagraphAtom } from './TextParagraphAtom';
import { TagGroupAtom } from './TagGroupAtom';
import { ListItemAtom } from './ListItemAtom';
import { ProjectEntryAtom } from './ProjectEntryAtom';
import { CertificateEntryAtom } from './CertificateEntryAtom';

interface Props {
  atom: PaginationAtom;
}

export function AtomRenderer({ atom }: Props) {
  switch (atom.type) {
    case 'header':
      return <HeaderAtom data={atom.data as HeaderBlockData} />;
    case 'sectionHeading':
      return <SectionHeadingAtom label={(atom.data as { label: Localizable<string> }).label} />;
    case 'timelineEntry':
      return <TimelineEntryAtom entry={atom.data as TimelineEntry} />;
    case 'textParagraph':
      return <TextParagraphAtom content={(atom.data as { content: Localizable<string> }).content} />;
    case 'tagGroup':
      return <TagGroupAtom category={atom.data as TagCloudCategory} />;
    case 'listItem':
      return <ListItemAtom item={atom.data as ListItem} />;
    case 'projectEntry':
      return <ProjectEntryAtom entry={atom.data as ProjectEntry} />;
    case 'certificateEntry':
      return <CertificateEntryAtom entry={atom.data as CertificateEntry} />;
    default:
      return null;
  }
}
