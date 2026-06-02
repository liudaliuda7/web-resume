'use client';

import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { SplitLayout } from '@/components/layout/SplitLayout';
import { EditorPanel } from '@/components/editor/EditorPanel';
import { PreviewPanel } from '@/components/preview/PreviewPanel';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/useResumeStore';
import api from '@/lib/api';

function EditorContent() {
  const setResumeList = useResumeStore((s) => s.setResumeList);

  useEffect(() => {
    const loadList = async () => {
      try {
        const res = await api.get('/resumes');
        setResumeList(res.data.map((r: any) => ({ id: r.id, title: r.title, updatedAt: r.updatedAt })));
      } catch {}
    };
    loadList();
  }, [setResumeList]);

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <SplitLayout
        left={<EditorPanel />}
        right={<PreviewPanel />}
      />
    </div>
  );
}

export default function EditorPage() {
  return (
    <AuthGuard>
      <EditorContent />
    </AuthGuard>
  );
}
