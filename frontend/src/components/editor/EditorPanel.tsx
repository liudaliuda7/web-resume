'use client';

import { useState } from 'react';
import { Tabs, Tab, Box, IconButton, TextField } from '@mui/material';
import { Delete, Edit, Check } from '@mui/icons-material';
import { SectionAccordion } from './SectionAccordion';
import { BlockForm } from './BlockForm';
import { AddBlockButton } from './AddBlockButton';
import { TemplatePanel } from './TemplatePanel';
import { AtsPanel } from './AtsPanel';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useResumeStore } from '@/store/useResumeStore';
import { ResumeBlock, BlockType, Localizable, BLOCK_TYPE_LABELS } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { useI18nStore } from '@/store/useI18nStore';

function getBlockLabel(block: ResumeBlock, t: (v: Localizable) => string): string {
  if (typeof block.label !== 'string') return t(block.label);
  return t(BLOCK_TYPE_LABELS[block.type] || block.label);
}

function BlockAccordion({ block }: { block: ResumeBlock }) {
  const removeBlock = useResumeStore((s) => s.removeBlock);
  const updateBlockMeta = useResumeStore((s) => s.updateBlockMeta);
  const { t, tContent } = useLocale();
  const resolvedLabel = getBlockLabel(block, tContent);
  const [editing, setEditing] = useState(false);
  const [editLabel, setEditLabel] = useState(resolvedLabel);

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
      <span>{resolvedLabel}</span>
      {block.removable && (
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); setEditing(true); setEditLabel(resolvedLabel); }}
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
  const { t } = useLocale();

  const sortedBlocks = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col">
      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 2, overflow: 'hidden' }}>
        <LanguageSwitcher />
      </Box>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" sx={{ minHeight: 36 }}>
          <Tab label={t(UI.tabContent)} sx={{ minHeight: 36, py: 0.5, fontSize: '0.8rem' }} />
          <Tab label={t(UI.tabDesign)} sx={{ minHeight: 36, py: 0.5, fontSize: '0.8rem' }} />
          <Tab label={t(UI.tabAiOptimize)} sx={{ minHeight: 36, py: 0.5, fontSize: '0.8rem' }} />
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
