'use client';

import { useRef, useEffect, useState } from 'react';
import { ResumeTemplate } from './ResumeTemplate';
import { useLocale } from '@/hooks/useLocale';

export function PreviewPanel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { dir } = useLocale();

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.clientWidth - 32;
      const pageWidth = 794; // A4 width at 96dpi
      setScale(Math.min(1, Math.max(0.5, containerWidth / pageWidth)));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full py-4 flex flex-col items-center">
      <div
        id="resume-preview"
        dir={dir}
        className="a4-page shadow-lg"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          width: 794,
          minHeight: 1123,
        }}
      >
        <ResumeTemplate />
      </div>
    </div>
  );
}
