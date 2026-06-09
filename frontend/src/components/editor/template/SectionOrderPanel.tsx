'use client';

import { Box, Typography, Switch } from '@mui/material';
import { DragHandle } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { SectionId } from '@/types/template';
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
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const sectionLabels: Record<SectionId, string> = {
  summary: 'Professional Summary',
  workExperience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
};

function SortableItem({ id, visible, onToggle }: { id: SectionId; visible: boolean; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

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
        {sectionLabels[id]}
      </Typography>
      <Switch
        size="small"
        checked={visible}
        onChange={onToggle}
      />
    </Box>
  );
}

export function SectionOrderPanel() {
  const sections = useResumeStore((s) => s.templateConfig.sections);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const reorderSections = useResumeStore((s) => s.reorderSections);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      reorderSections(oldIndex, newIndex);
    }
  }

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Section Order</Typography>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {sections.map((section) => (
            <SortableItem
              key={section.id}
              id={section.id}
              visible={section.visible}
              onToggle={() => toggleSectionVisibility(section.id)}
            />
          ))}
        </SortableContext>
      </DndContext>
    </Box>
  );
}
