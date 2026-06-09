import { Skill } from '@/types/resume';

interface Props {
  items: Skill[];
  sectionStyle?: React.CSSProperties;
  variant?: 'list' | 'inline';
}

export function SkillsSection({ items, sectionStyle, variant = 'list' }: Props) {
  if (items.length === 0) return null;

  return (
    <div style={{ marginBottom: '14px', ...sectionStyle }}>
      <h2 style={{
        fontSize: '12pt',
        fontWeight: 700,
        textTransform: 'uppercase',
        borderBottom: '1px solid #D1D5DB',
        paddingBottom: '2px',
        marginBottom: '6px',
        color: 'var(--color-primary)',
        fontFamily: 'var(--font-family)',
      }}>
        Skills
      </h2>
      {items.map((skill) => (
        <div key={skill.id} style={{ marginBottom: '4px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
          {skill.category && <strong>{skill.category}: </strong>}
          {skill.items.join(', ')}
        </div>
      ))}
    </div>
  );
}
