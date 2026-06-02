'use client';

import { TextField, Button, IconButton, Paper } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';

export function EducationForm() {
  const education = useResumeStore((s) => s.data.education);
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const removeEducation = useResumeStore((s) => s.removeEducation);

  return (
    <div className="flex flex-col gap-4">
      {education.map((item) => (
        <Paper key={item.id} variant="outlined" className="p-4 relative">
          <IconButton
            size="small"
            onClick={() => removeEducation(item.id)}
            className="absolute top-2 right-2"
            color="error"
          >
            <Delete fontSize="small" />
          </IconButton>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
            <TextField
              label="Institution"
              value={item.institution}
              onChange={(e) => updateEducation(item.id, 'institution', e.target.value)}
              fullWidth
            />
            <TextField
              label="Degree"
              value={item.degree}
              onChange={(e) => updateEducation(item.id, 'degree', e.target.value)}
              fullWidth
            />
            <TextField
              label="Field of Study"
              value={item.field}
              onChange={(e) => updateEducation(item.id, 'field', e.target.value)}
              fullWidth
            />
            <TextField
              label="GPA"
              value={item.gpa}
              onChange={(e) => updateEducation(item.id, 'gpa', e.target.value)}
              fullWidth
            />
            <TextField
              label="Start Date"
              value={item.startDate}
              onChange={(e) => updateEducation(item.id, 'startDate', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            <TextField
              label="End Date"
              value={item.endDate}
              onChange={(e) => updateEducation(item.id, 'endDate', e.target.value)}
              placeholder="YYYY-MM or Present"
              fullWidth
            />
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={addEducation} variant="outlined" size="small">
        Add Education
      </Button>
    </div>
  );
}
