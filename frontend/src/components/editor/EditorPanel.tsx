'use client';

import { useState } from 'react';
import { Tabs, Tab, Box, IconButton, TextField } from '@mui/material';
import { Delete, Edit, Check } from '@mui/icons-material';
import { SectionAccordion } from './SectionAccordion';
import { BlockForm } from './BlockForm';
import { AddBlockButton } from './AddBlockButton';
import { TemplatePanel } from './TemplatePanel';
import { AtsPanel } from './AtsPanel';
import { useResumeStore } from '@/store/useResumeStore';
import { ResumeBlock } from '@/types/blocks';

function BlockAccordion({ block }: { block: ResumeBlock }) {
  const removeBlock = useResumeStore((s) => s.removeBlock);
  const updateBlockMeta = useResumeStore((s) => s.updateBlockMeta);
  const [editing, setEditing] = useState(false);
  const [editLabel, setEditLabel] = useState(block.label);

  const handleSaveLabel = () => {
    if (editLabel.trim()) {
      updateBlockMeta(block.id, { label: editLabel.trim() });
    }
    setEditing(false);
  };

  const titleContent = editing ? (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <TextField
        size="small"
        value={editLabel}
        onChange={(e) => setEditLabel(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSaveLabel()}
        autoFocus
        sx={{ '& .MuiInputBase-input': { fontSize: '0.85rem', py: 0.25 } }}
      />
      <IconButton size="small" onClick={handleSaveLabel}><Check fontSize="small" /></IconButton>
    </div>
  ) : (
    <div className="flex items-center gap-1">
      <span>{block.label}</span>
      {block.removable && (
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); setEditing(true); setEditLabel(block.label); }}
          sx={{ opacity: 0.5, '&:hover': { opacity: 1 } }}
        >
          <Edit sx={{ fontSize: 14 }} />
        </IconButton>
      )}
    </div>
  );

  return (
    <SectionAccordion
      title={block.label}
      titleContent={titleContent}
      defaultExpanded={block.type === 'header'}
      actions={
        block.removable ? (
          <IconButton size="small" onClick={() => removeBlock(block.id)} color="error">
            <Delete fontSize="small" />
          </IconButton>
        ) : undefined
      }
    >
      <BlockForm block={block} />
    </SectionAccordion>
  );
}

export function EditorPanel() {
  const [tab, setTab] = useState(0);
  const blocks = useResumeStore((s) => s.data.blocks);

  const sortedBlocks = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col">
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" sx={{ minHeight: 36 }}>
          <Tab label="Content" sx={{ minHeight: 36, py: 0.5, fontSize: '0.8rem' }} />
          <Tab label="Design" sx={{ minHeight: 36, py: 0.5, fontSize: '0.8rem' }} />
          <Tab label="AI Optimize" sx={{ minHeight: 36, py: 0.5, fontSize: '0.8rem' }} />
        </Tabs>
      </Box>

      {tab === 0 && (
        <>
          {sortedBlocks.map((block) => (
            <BlockAccordion key={block.id} block={block} />
          ))}
          <AddBlockButton />
        </>
      )}

      {tab === 1 && <TemplatePanel />}

      {tab === 2 && <AtsPanel />}
    </div>
  );
}
