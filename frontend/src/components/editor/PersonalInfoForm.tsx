'use client';

import { TextField } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';

export function PersonalInfoForm() {
  const { personalInfo } = useResumeStore((s) => s.data);
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <TextField
        label="Full Name"
        value={personalInfo.fullName}
        onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
        fullWidth
        className="sm:col-span-2"
      />
      <TextField
        label="Email"
        type="email"
        value={personalInfo.email}
        onChange={(e) => updatePersonalInfo('email', e.target.value)}
        fullWidth
      />
      <TextField
        label="Phone"
        value={personalInfo.phone}
        onChange={(e) => updatePersonalInfo('phone', e.target.value)}
        fullWidth
      />
      <TextField
        label="Location"
        value={personalInfo.location}
        onChange={(e) => updatePersonalInfo('location', e.target.value)}
        fullWidth
      />
      <TextField
        label="LinkedIn"
        value={personalInfo.linkedIn}
        onChange={(e) => updatePersonalInfo('linkedIn', e.target.value)}
        fullWidth
      />
      <TextField
        label="Website"
        value={personalInfo.website}
        onChange={(e) => updatePersonalInfo('website', e.target.value)}
        fullWidth
        className="sm:col-span-2"
      />
      <TextField
        label="Professional Summary"
        value={personalInfo.summary}
        onChange={(e) => updatePersonalInfo('summary', e.target.value)}
        fullWidth
        multiline
        rows={3}
        className="sm:col-span-2"
      />
    </div>
  );
}
