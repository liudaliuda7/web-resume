'use client';

import { useState } from 'react';
import { Button, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { Add, Notes, Timeline, LocalOffer, FormatListBulleted, Code, WorkspacePremium } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { BlockType } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

const BLOCK_OPTIONS: { type: BlockType; labelKey: keyof typeof UI; icon: React.ReactNode }[] = [
  { type: 'text', labelKey: 'blockTextSection', icon: <Notes fontSize="small" /> },
  { type: 'timeline', labelKey: 'blockTimeline', icon: <Timeline fontSize="small" /> },
  { type: 'tagCloud', labelKey: 'blockSkills', icon: <LocalOffer fontSize="small" /> },
  { type: 'list', labelKey: 'blockList', icon: <FormatListBulleted fontSize="small" /> },
  { type: 'projects', labelKey: 'blockProjects', icon: <Code fontSize="small" /> },
  { type: 'certificates', labelKey: 'blockCertificates', icon: <WorkspacePremium fontSize="small" /> },
];

export function AddBlockButton() {
  const addBlock = useResumeStore((s) => s.addBlock);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { t } = useLocale();

  const handleAdd = (type: BlockType) => {
    addBlock(type);
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        startIcon={<Add />}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        variant="outlined"
        size="small"
        fullWidth
        sx={{ mt: 1 }}
      >
        {t(UI.addSection)}
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {BLOCK_OPTIONS.map((opt) => (
          <MenuItem key={opt.type} onClick={() => handleAdd(opt.type)}>
            <ListItemIcon>{opt.icon}</ListItemIcon>
            <ListItemText>{t(UI[opt.labelKey] as any)}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
