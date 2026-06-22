'use client';

import { AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem, TextField, Snackbar, Alert, Chip } from '@mui/material';
import { AccountCircle, Save, Add, Share, History, Insights, Extension } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useResumeStore } from '@/store/useResumeStore';
import { useCollaborationStore } from '@/store/useCollaborationStore';
import api from '@/lib/api';
import { TemplateConfig, DEFAULT_TEMPLATE_CONFIG } from '@/types/template';
import { PdfExportButton } from '@/components/common/PdfExportButton';
import { PdfImportButton } from '@/components/common/PdfImportButton';
import CollaboratorAvatars from '@/components/collaboration/CollaboratorAvatars';
import InvitationsBadge from '@/components/collaboration/InvitationsBadge';
import ShareDialog from '@/components/collaboration/ShareDialog';
import VersionHistoryDrawer from '@/components/version/VersionHistoryDrawer';
import { OfflineIndicator } from '@/components/pwa/OfflineIndicator';
import { SyncStatusBadge } from '@/components/pwa/SyncStatusBadge';
import { keyManager } from '@/lib/crypto/keyManager';
import { encrypt, decrypt, isEncrypted } from '@/lib/crypto/encryption';
import { encodeToBase64, decodeFromBase64 } from '@/lib/base64';
import { LocaleDropdown } from '@/components/common/LocaleDropdown';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { useI18nStore } from '@/store/useI18nStore';

function parseTemplateFromApi(t: any): TemplateConfig {
  return {
    layout: t.layout,
    colors: JSON.parse(t.colors),
    font: JSON.parse(t.font),
  };
}

export function Header() {
  const { user, logout } = useAuthStore();
  const { currentResumeId, templateId, title, data, templateConfig, isDirty, setTitle, setResumeData, setTemplateId, resetToEmpty, markClean, resumeList, setResumeList } = useResumeStore();
  const { isConnected, myRole, connect, disconnect, requestSave } = useCollaborationStore();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  const { t } = useLocale();

  useEffect(() => {
    if (currentResumeId) {
      const token = localStorage.getItem('web-resume-token');
      if (token) {
        connect(currentResumeId, token);
      }
    }
    return () => {
      disconnect();
    };
  }, [currentResumeId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save or update template first
      const templatePayload = {
        name: title + ' Template',
        layout: templateConfig.layout,
        colors: JSON.stringify(templateConfig.colors),
        font: JSON.stringify(templateConfig.font),
        sections: '[]',
      };

      let savedTemplateId = templateId;
      if (savedTemplateId) {
        await api.put(`/templates/${savedTemplateId}`, templatePayload);
      } else {
        const tRes = await api.post('/templates', templatePayload);
        savedTemplateId = tRes.data.id;
        setTemplateId(savedTemplateId);
      }

      // Save resume with template reference — strip templateConfig from data
      const { templateConfig: _tc, ...pureData } = data as any;
      const dataJson = JSON.stringify(pureData);
      const dataStr = keyManager.isEncryptionEnabled() && keyManager.isReady()
        ? await encrypt(dataJson, keyManager.getKey())
        : dataJson;
      const payload = { title, data: encodeToBase64(dataStr), templateId: savedTemplateId };
      if (currentResumeId) {
        await api.put(`/resumes/${currentResumeId}`, payload);
      } else {
        const res = await api.post('/resumes', payload);
        setResumeData({ ...data, templateConfig }, res.data.id, title, savedTemplateId);
      }
      markClean();
      setSnackbar({ open: true, message: t(UI.savedSuccess), severity: 'success' });
      loadResumeList();
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || t(UI.failedToSave);
      setSnackbar({ open: true, message, severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const loadResumeList = async () => {
    try {
      const res = await api.get('/resumes');
      setResumeList(res.data.map((r: any) => ({ id: r.id, title: r.title, updatedAt: r.updatedAt })));
    } catch {}
  };

  const loadResume = async (id: number) => {
    try {
      const res = await api.get(`/resumes/${id}`);
      let rawData = decodeFromBase64(res.data.data);

      if (isEncrypted(rawData) && keyManager.isReady()) {
        rawData = await decrypt(rawData, keyManager.getKey());
      }

      const parsed = JSON.parse(rawData);
      // Strip any legacy templateConfig from data JSON
      const { templateConfig: _legacy, ...pureData } = parsed;
      const templateFromApi = res.data.template;
      let config: TemplateConfig | undefined;
      let loadedTemplateId: number | null = null;
      if (templateFromApi) {
        config = parseTemplateFromApi(templateFromApi);
        loadedTemplateId = templateFromApi.id;
      }
      setResumeData({ ...pureData, templateConfig: config }, res.data.id, res.data.title, loadedTemplateId);
    } catch {
      setSnackbar({ open: true, message: t(UI.failedToLoad), severity: 'error' });
    }
  };

  const handleNew = () => {
    resetToEmpty();
  };

  return (
    <>
      <AppBar position="static" color="default" elevation={1} className="bg-white">
        <Toolbar className="gap-2">
          <Typography variant="h6" className="font-bold text-primary mr-2" sx={{ color: 'primary.main' }}>
            {t(UI.appName)}
          </Typography>
          <TextField
            size="small"
            value={title === 'Untitled Resume' ? t(UI.untitledResume) : title}
            onChange={(e) => setTitle(e.target.value)}
            variant="standard"
            className="w-48"
          />
          <Button
            startIcon={<Add />}
            size="small"
            onClick={handleNew}
          >
            {t(UI.newResume)}
          </Button>
          <Button
            startIcon={<Save />}
            variant="contained"
            size="small"
            onClick={handleSave}
            disabled={saving || !isDirty}
          >
            {saving ? t(UI.saving) : t(UI.save)}
          </Button>
          <PdfExportButton />
          <PdfImportButton />

          <Button
            startIcon={<Insights />}
            size="small"
            onClick={() => window.location.href = '/insights'}
          >
            {t(UI.insights)}
          </Button>

          <Button
            startIcon={<Extension />}
            size="small"
            onClick={() => window.location.href = '/plugins'}
          >
            {t(UI.plugins)}
          </Button>

          {currentResumeId && (
            <>
              <Button
                startIcon={<Share />}
                size="small"
                onClick={() => setShareOpen(true)}
              >
                {t(UI.share)}
              </Button>
              <Button
                startIcon={<History />}
                size="small"
                onClick={() => setHistoryOpen(true)}
              >
                {t(UI.history)}
              </Button>
            </>
          )}

          <CollaboratorAvatars />
          <InvitationsBadge />
          <OfflineIndicator />
          <SyncStatusBadge />

          <LocaleDropdown />

          {isConnected && myRole && myRole === 'VIEWER' && (
            <Chip label={t(UI.viewOnly)} size="small" color="warning" variant="outlined" sx={{ ml: 1 }} />
          )}

          {resumeList.length > 0 && (
            <Button size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
              {t(UI.myResumes(resumeList.length))}
            </Button>
          )}

          <div className="flex-1" />
          <Typography variant="body2" className="mr-2">
            {user?.name}
          </Typography>
          <IconButton onClick={() => { logout(); window.location.href = '/login'; }}>
            <AccountCircle />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {resumeList.map((r) => (
          <MenuItem key={r.id} onClick={() => { loadResume(r.id); setAnchorEl(null); }}>
            {r.title}
          </MenuItem>
        ))}
      </Menu>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>

      {currentResumeId && (
        <>
          <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} resumeId={currentResumeId} />
          <VersionHistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} resumeId={currentResumeId} />
        </>
      )}
    </>
  );
}
