'use client';

import { TextField, Button, IconButton, Paper, Chip } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { ProjectsBlockData, ProjectEntry } from '@/types/blocks';
import { useState } from 'react';

interface Props {
  blockId: string;
  data: ProjectsBlockData;
}

export function ProjectsBlockForm({ blockId, data }: Props) {
  const addBlockItem = useResumeStore((s) => s.addBlockItem);
  const removeBlockItem = useResumeStore((s) => s.removeBlockItem);
  const updateBlockItem = useResumeStore((s) => s.updateBlockItem);
  const updateBlockData = useResumeStore((s) => s.updateBlockData);
  const [techInput, setTechInput] = useState<Record<string, string>>({});

  const handleTechKeyDown = (entryId: string, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = techInput[entryId]?.trim();
      if (value) {
        updateBlockData(blockId, (d: ProjectsBlockData) => {
          const entry = d.entries.find((en) => en.id === entryId);
          if (entry && !entry.technologies.includes(value)) {
            entry.technologies.push(value);
          }
        });
        setTechInput((prev) => ({ ...prev, [entryId]: '' }));
      }
    }
  };

  const removeTech = (entryId: string, tech: string) => {
    updateBlockData(blockId, (d: ProjectsBlockData) => {
      const entry = d.entries.find((en) => en.id === entryId);
      if (entry) {
        entry.technologies = entry.technologies.filter((t) => t !== tech);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {data.entries.map((entry) => (
        <Paper key={entry.id} variant="outlined" className="p-4 relative">
          <IconButton
            size="small"
            onClick={() => removeBlockItem(blockId, entry.id)}
            className="absolute top-2 right-2"
            color="error"
          >
            <Delete fontSize="small" />
          </IconButton>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
            <TextField
              label="Project Name"
              value={entry.name}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'name', e.target.value)}
              fullWidth
            />
            <TextField
              label="URL"
              value={entry.url || ''}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'url', e.target.value)}
              fullWidth
            />
            <TextField
              label="Start Date"
              value={entry.startDate || ''}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'startDate', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            <TextField
              label="End Date"
              value={entry.endDate || ''}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'endDate', e.target.value)}
              placeholder="YYYY-MM or Present"
              fullWidth
            />
            <TextField
              label="Description"
              value={entry.description}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'description', e.target.value)}
              fullWidth
              multiline
              rows={2}
              className="sm:col-span-2"
            />
            <div className="sm:col-span-2">
              <TextField
                label="Add technology (press Enter)"
                value={techInput[entry.id] || ''}
                onChange={(e) => setTechInput((prev) => ({ ...prev, [entry.id]: e.target.value }))}
                onKeyDown={(e) => handleTechKeyDown(entry.id, e as any)}
                fullWidth
                size="small"
              />
              <div className="flex flex-wrap gap-1 mt-2">
                {entry.technologies.map((tech) => (
                  <Chip key={tech} label={tech} size="small" onDelete={() => removeTech(entry.id, tech)} />
                ))}
              </div>
            </div>
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={() => addBlockItem(blockId)} variant="outlined" size="small">
        Add Project
      </Button>
    </div>
  );
}
