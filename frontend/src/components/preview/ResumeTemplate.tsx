'use client';

import { useResumeStore } from '@/store/useResumeStore';

export function ResumeTemplate() {
  const { personalInfo, workExperience, education, skills } = useResumeStore((s) => s.data);

  return (
    <div style={{ fontFamily: '"Times New Roman", Georgia, serif', fontSize: '11pt', lineHeight: '1.4', color: '#111827' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '16px', borderBottom: '2px solid #1D4ED8', paddingBottom: '12px' }}>
        <h1 style={{ fontSize: '22pt', fontWeight: 700, margin: '0 0 4px 0', color: '#111827' }}>
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <div style={{ fontSize: '9.5pt', color: '#374151', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>| {personalInfo.phone}</span>}
          {personalInfo.location && <span>| {personalInfo.location}</span>}
          {personalInfo.linkedIn && <span>| {personalInfo.linkedIn}</span>}
          {personalInfo.website && <span>| {personalInfo.website}</span>}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={{ fontSize: '12pt', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #D1D5DB', paddingBottom: '2px', marginBottom: '6px', color: '#1D4ED8' }}>
            Professional Summary
          </h2>
          <p style={{ margin: 0, fontSize: '10.5pt' }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Work Experience */}
      {workExperience.length > 0 && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={{ fontSize: '12pt', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #D1D5DB', paddingBottom: '2px', marginBottom: '6px', color: '#1D4ED8' }}>
            Experience
          </h2>
          {workExperience.map((exp) => (
            <div key={exp.id} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <strong style={{ fontSize: '11pt' }}>{exp.position || 'Position'}</strong>
                <span style={{ fontSize: '9.5pt', color: '#6B7280' }}>
                  {exp.startDate} - {exp.endDate || 'Present'}
                </span>
              </div>
              <div style={{ fontSize: '10.5pt', color: '#374151', fontStyle: 'italic' }}>
                {exp.company || 'Company'}
              </div>
              {exp.description && (
                <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', fontSize: '10.5pt' }}>
                  {exp.description.split('\n').filter(Boolean).map((line, i) => (
                    <li key={i} style={{ marginBottom: '2px' }}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={{ fontSize: '12pt', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #D1D5DB', paddingBottom: '2px', marginBottom: '6px', color: '#1D4ED8' }}>
            Education
          </h2>
          {education.map((edu) => (
            <div key={edu.id} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <strong style={{ fontSize: '11pt' }}>
                  {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                </strong>
                <span style={{ fontSize: '9.5pt', color: '#6B7280' }}>
                  {edu.startDate} - {edu.endDate || 'Present'}
                </span>
              </div>
              <div style={{ fontSize: '10.5pt', color: '#374151' }}>
                {edu.institution || 'Institution'}
                {edu.gpa && <span> | GPA: {edu.gpa}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={{ fontSize: '12pt', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #D1D5DB', paddingBottom: '2px', marginBottom: '6px', color: '#1D4ED8' }}>
            Skills
          </h2>
          {skills.map((skill) => (
            <div key={skill.id} style={{ marginBottom: '4px', fontSize: '10.5pt' }}>
              {skill.category && <strong>{skill.category}: </strong>}
              {skill.items.join(', ')}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!personalInfo.fullName && workExperience.length === 0 && education.length === 0 && skills.length === 0 && (
        <div style={{ textAlign: 'center', color: '#9CA3AF', marginTop: '80px', fontSize: '12pt' }}>
          <p>Start filling in the editor to see your resume here</p>
        </div>
      )}
    </div>
  );
}
