'use client';

import { Box, Typography, Switch } from '@mui/material';
import { DragHandle } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { ResumeBlock, Localizable, BLOCK_TYPE_LABELS } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function getBlockLabel(block: ResumeBlock, t: (v: Localizable) => string): string {
  if (typeof block.label !== 'string') return t(block.label);
  return t(BLOCK_TYPE_LABELS[block.type] || block.label);
}

function SortableItem({ block, onToggle }: { block: ResumeBlock; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const { t, tContent } = useLocale();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        p: 0.75,
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'grey.200',
        backgroundColor: 'white',
        mb: 0.5,
      }}
    >
      <Box {...attributes} {...listeners} sx={{ cursor: 'grab', display: 'flex', color: 'grey.400' }}>
        <DragHandle fontSize="small" />
      </Box>
      <Typography variant="body2" sx={{ flex: 1, fontSize: '0.8rem' }}>
        {getBlockLabel(block, tContent)}
      </Typography>
      <Switch
        size="small"
        checked={block.visible}
        onChange={onToggle}
      />
    </Box>
  );
}

export function SectionOrderPanel() {
  const blocks = useResumeStore((s) => s.data.blocks);
  const updateBlockMeta = useResumeStore((s) => s.updateBlockMeta);
  const reorderBlocks = useResumeStore((s) => s.reorderBlocks);
  const { t } = useLocale();

  const sortedBlocks = [...blocks]
    .filter((b) => b.type !== 'header')
    .sort((a, b) => a.order - b.order);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sortedBlocks.findIndex((b) => b.id === active.id);
      const newIndex = sortedBlocks.findIndex((b) => b.id === over.id);
      reorderBlocks(oldIndex + 1, newIndex + 1);
    }
  }

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>{t(UI.designSectionOrder)}</Typography>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sortedBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {sortedBlocks.map((block) => (
            <SortableItem
              key={block.id}
              block={block}
              onToggle={() => updateBlockMeta(block.id, { visible: !block.visible })}
            />
          ))}
        </SortableContext>
      </DndContext>
    </Box>
  );
}
