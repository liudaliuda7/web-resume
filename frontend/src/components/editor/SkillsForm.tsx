'use client';

import { TextField, Button, IconButton, Paper, Chip, Typography } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { useState } from 'react';

export function SkillsForm() {
  const skills = useResumeStore((s) => s.data.skills);
  const addSkillCategory = useResumeStore((s) => s.addSkillCategory);
  const updateSkillCategory = useResumeStore((s) => s.updateSkillCategory);
  const addSkillItem = useResumeStore((s) => s.addSkillItem);
  const removeSkillItem = useResumeStore((s) => s.removeSkillItem);
  const removeSkillCategory = useResumeStore((s) => s.removeSkillCategory);
  const [inputValues, setInputValues] = useState<Record<string, string>>({});

  const handleKeyDown = (categoryId: string, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = inputValues[categoryId]?.trim();
      if (value) {
        addSkillItem(categoryId, value);
        setInputValues((prev) => ({ ...prev, [categoryId]: '' }));
      }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {skills.map((skill) => (
        <Paper key={skill.id} variant="outlined" className="p-4 relative">
          <IconButton
            size="small"
            onClick={() => removeSkillCategory(skill.id)}
            className="absolute top-2 right-2"
            color="error"
          >
            <Delete fontSize="small" />
          </IconButton>
          <div className="flex flex-col gap-3 pr-8">
            <TextField
              label="Category"
              value={skill.category}
              onChange={(e) => updateSkillCategory(skill.id, e.target.value)}
              fullWidth
              placeholder="e.g., Programming Languages"
            />
            <TextField
              label="Add skill (press Enter)"
              value={inputValues[skill.id] || ''}
              onChange={(e) => setInputValues((prev) => ({ ...prev, [skill.id]: e.target.value }))}
              onKeyDown={(e) => handleKeyDown(skill.id, e as any)}
              fullWidth
            />
            <div className="flex flex-wrap gap-1">
              {skill.items.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  size="small"
                  onDelete={() => removeSkillItem(skill.id, item)}
                />
              ))}
            </div>
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={addSkillCategory} variant="outlined" size="small">
        Add Skill Category
      </Button>
    </div>
  );
}
