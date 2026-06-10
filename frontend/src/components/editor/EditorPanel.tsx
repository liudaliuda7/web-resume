'use client';

import { useState } from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import { SectionAccordion } from './SectionAccordion';
import { PersonalInfoForm } from './PersonalInfoForm';
import { WorkExperienceForm } from './WorkExperienceForm';
import { EducationForm } from './EducationForm';
import { SkillsForm } from './SkillsForm';
import { TemplatePanel } from './TemplatePanel';
import { AtsPanel } from './AtsPanel';

export function EditorPanel() {
  const [tab, setTab] = useState(0);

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
          <SectionAccordion title="Personal Information" defaultExpanded>
            <PersonalInfoForm />
          </SectionAccordion>
          <SectionAccordion title="Work Experience" defaultExpanded>
            <WorkExperienceForm />
          </SectionAccordion>
          <SectionAccordion title="Education">
            <EducationForm />
          </SectionAccordion>
          <SectionAccordion title="Skills">
            <SkillsForm />
          </SectionAccordion>
        </>
      )}

      {tab === 1 && <TemplatePanel />}

      {tab === 2 && <AtsPanel />}
    </div>
  );
}
