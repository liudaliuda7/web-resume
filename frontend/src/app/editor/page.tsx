'use client';

import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { SplitLayout } from '@/components/layout/SplitLayout';
import { EditorPanel } from '@/components/editor/EditorPanel';
import { PreviewPanel } from '@/components/preview/PreviewPanel';
import { useEffect, useState } from 'react';
import { useResumeStore } from '@/store/useResumeStore';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import EncryptionSetupWizard from '@/components/encryption/EncryptionSetupWizard';

function EditorContent() {
  const setResumeList = useResumeStore((s) => s.setResumeList);
  const { isEncryptionEnabled } = useAuth();
  const [showSetupWizard, setShowSetupWizard] = useState(false);

  useEffect(() => {
    const loadList = async () => {
      try {
        const res = await api.get('/resumes');
        setResumeList(res.data.map((r: any) => ({ id: r.id, title: r.title, updatedAt: r.updatedAt })));
      } catch {}
    };
    loadList();
  }, [setResumeList]);

  useEffect(() => {
    if (!isEncryptionEnabled) {
      const dismissed = localStorage.getItem('web-resume-encryption-dismissed');
      if (!dismissed) {
        setShowSetupWizard(true);
      }
    }
  }, [isEncryptionEnabled]);

  const handleDismiss = () => {
    setShowSetupWizard(false);
    localStorage.setItem('web-resume-encryption-dismissed', Date.now().toString());
  };

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <SplitLayout
        left={<EditorPanel />}
        right={<PreviewPanel />}
      />
      <EncryptionSetupWizard
        open={showSetupWizard}
        onClose={handleDismiss}
        onComplete={() => setShowSetupWizard(false)}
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
