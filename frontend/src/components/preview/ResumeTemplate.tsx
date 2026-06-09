'use client';

import { useResumeStore } from '@/store/useResumeStore';
import { ClassicLayout } from './layouts/ClassicLayout';
import { ModernLayout } from './layouts/ModernLayout';
import { SidebarLayout } from './layouts/SidebarLayout';
import { LayoutType } from '@/types/template';

const layoutComponents = {
  classic: ClassicLayout,
  modern: ModernLayout,
  sidebar: SidebarLayout,
} satisfies Record<LayoutType, React.ComponentType<any>>;

export function ResumeTemplate() {
  const data = useResumeStore((s) => s.data);
  const config = useResumeStore((s) => s.templateConfig);

  const hasContent = data.personalInfo.fullName || data.workExperience.length > 0 || data.education.length > 0 || data.skills.length > 0;

  if (!hasContent) {
    return (
      <div style={{ textAlign: 'center', color: '#9CA3AF', marginTop: '80px', fontSize: '12pt' }}>
        <p>Start filling in the editor to see your resume here</p>
      </div>
    );
  }

  const LayoutComponent = layoutComponents[config.layout];

  return <LayoutComponent data={data} config={config} />;
}
