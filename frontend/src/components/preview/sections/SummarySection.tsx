interface Props {
  summary: string;
  sectionStyle?: React.CSSProperties;
}

export function SummarySection({ summary, sectionStyle }: Props) {
  if (!summary) return null;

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
        Professional Summary
      </h2>
      <p style={{ margin: 0, fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
        {summary}
      </p>
    </div>
  );
}
