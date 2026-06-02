'use client';

import { SectionAccordion } from './SectionAccordion';
import { PersonalInfoForm } from './PersonalInfoForm';
import { WorkExperienceForm } from './WorkExperienceForm';
import { EducationForm } from './EducationForm';
import { SkillsForm } from './SkillsForm';

export function EditorPanel() {
  return (
    <div className="flex flex-col">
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
    </div>
  );
}
