interface Props {
  label: string;
  content: string;
}

export function TextSection({ label, content }: Props) {
  if (!content) return null;

  return (
    <div style={{ marginBottom: '14px' }}>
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
        {label}
      </h2>
      <p style={{ margin: 0, fontSize: 'var(--font-body)', color: 'var(--color-text)', whiteSpace: 'pre-line' }}>
        {content}
      </p>
    </div>
  );
}
