'use client';

import { useState } from 'react';
import { Button, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { Add, Notes, Timeline, LocalOffer, FormatListBulleted, Code, WorkspacePremium } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { BlockType } from '@/types/blocks';

const BLOCK_OPTIONS: { type: BlockType; label: string; icon: React.ReactNode }[] = [
  { type: 'text', label: 'Text Section', icon: <Notes fontSize="small" /> },
  { type: 'timeline', label: 'Timeline', icon: <Timeline fontSize="small" /> },
  { type: 'tagCloud', label: 'Skills / Tags', icon: <LocalOffer fontSize="small" /> },
  { type: 'list', label: 'List', icon: <FormatListBulleted fontSize="small" /> },
  { type: 'projects', label: 'Projects', icon: <Code fontSize="small" /> },
  { type: 'certificates', label: 'Certificates', icon: <WorkspacePremium fontSize="small" /> },
];

export function AddBlockButton() {
  const addBlock = useResumeStore((s) => s.addBlock);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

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
        Add Section
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {BLOCK_OPTIONS.map((opt) => (
          <MenuItem key={opt.type} onClick={() => handleAdd(opt.type)}>
            <ListItemIcon>{opt.icon}</ListItemIcon>
            <ListItemText>{opt.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
