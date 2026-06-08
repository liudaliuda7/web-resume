/**
 * Lazy-load pdfjs-dist from CDN to avoid Next.js webpack bundling conflicts.
 * pdfjs-dist v5 has an embedded webpack runtime that clashes with Next.js.
 */
async function getPdfjsLib() {
  // pdfjs-dist is available on CDN as a global
  // We load the types from the installed package for TypeScript benefits
  type PdfjsType = typeof import('pdfjs-dist');

  if (typeof window !== 'undefined' && (window as any).pdfjsLib) {
    return (window as any).pdfjsLib as PdfjsType;
  }

  // Load from CDN using a script tag
  const script = document.createElement('script');
  script.src = 'https://unpkg.com/pdfjs-dist@5.6.205/build/pdf.min.mjs';
  script.type = 'module';
  const loaded = new Promise<void>((resolve, reject) => {
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('CDN 加载 pdfjs-dist 失败'));
  });
  document.head.appendChild(script);
  await loaded;

  // After the module script loads, pdfjsLib might be available or we need to import
  // Actually for module scripts, the exports aren't globals. Let's try dynamic import.
  try {
    const mod = await import('https://unpkg.com/pdfjs-dist@5.6.205/build/pdf.min.mjs');
    (window as any).pdfjsLib = mod;
    return mod as PdfjsType;
  } catch (e: any) {
    throw new Error(`pdfjs-dist CDN 导入失败: ${e?.message || e}`);
  }
}
