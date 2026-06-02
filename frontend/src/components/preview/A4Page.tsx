'use client';

import { useRef, useEffect, useState } from 'react';

export function A4Page({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current && pageRef.current) {
        const containerWidth = containerRef.current.clientWidth - 32;
        const pageWidth = 794; // 210mm in px at 96dpi
        const newScale = Math.min(1, containerWidth / pageWidth);
        setScale(newScale);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full flex justify-center py-4">
      <div
        ref={pageRef}
        id="resume-preview"
        className="a4-page"
        style={{ transform: `scale(${scale})`, marginBottom: `${(scale - 1) * 1123}px` }}
      >
        {children}
      </div>
    </div>
  );
}
