'use client';

import { TextField, Button, IconButton, Paper, Typography } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';

export function WorkExperienceForm() {
  const workExperience = useResumeStore((s) => s.data.workExperience);
  const addWorkExperience = useResumeStore((s) => s.addWorkExperience);
  const updateWorkExperience = useResumeStore((s) => s.updateWorkExperience);
  const removeWorkExperience = useResumeStore((s) => s.removeWorkExperience);

  return (
    <div className="flex flex-col gap-4">
      {workExperience.map((item) => (
        <Paper key={item.id} variant="outlined" className="p-4 relative">
          <IconButton
            size="small"
            onClick={() => removeWorkExperience(item.id)}
            className="absolute top-2 right-2"
            color="error"
          >
            <Delete fontSize="small" />
          </IconButton>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
            <TextField
              label="Company"
              value={item.company}
              onChange={(e) => updateWorkExperience(item.id, 'company', e.target.value)}
              fullWidth
            />
            <TextField
              label="Position"
              value={item.position}
              onChange={(e) => updateWorkExperience(item.id, 'position', e.target.value)}
              fullWidth
            />
            <TextField
              label="Start Date"
              value={item.startDate}
              onChange={(e) => updateWorkExperience(item.id, 'startDate', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            <TextField
              label="End Date"
              value={item.endDate}
              onChange={(e) => updateWorkExperience(item.id, 'endDate', e.target.value)}
              placeholder="YYYY-MM or Present"
              fullWidth
            />
            <TextField
              label="Description"
              value={item.description}
              onChange={(e) => updateWorkExperience(item.id, 'description', e.target.value)}
              fullWidth
              multiline
              rows={3}
              className="sm:col-span-2"
              helperText="One bullet point per line"
            />
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={addWorkExperience} variant="outlined" size="small">
        Add Experience
      </Button>
    </div>
  );
}
