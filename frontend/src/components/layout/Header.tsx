'use client';

import { AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem, TextField, Snackbar, Alert } from '@mui/material';
import { AccountCircle, Save, Add } from '@mui/icons-material';
import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useResumeStore } from '@/store/useResumeStore';
import api from '@/lib/api';
import { TemplateConfig, DEFAULT_TEMPLATE_CONFIG } from '@/types/template';
import { PdfExportButton } from '@/components/common/PdfExportButton';
import { PdfImportButton } from '@/components/common/PdfImportButton';

function parseTemplateFromApi(t: any): TemplateConfig {
  return {
    layout: t.layout,
    colors: JSON.parse(t.colors),
    font: JSON.parse(t.font),
    sections: JSON.parse(t.sections),
  };
}

export function Header() {
  const { user, logout } = useAuthStore();
  const { currentResumeId, templateId, title, data, templateConfig, isDirty, setTitle, setResumeData, setTemplateId, resetToEmpty, markClean, resumeList, setResumeList } = useResumeStore();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save or update template first
      const templatePayload = {
        name: title + ' Template',
        layout: templateConfig.layout,
        colors: JSON.stringify(templateConfig.colors),
        font: JSON.stringify(templateConfig.font),
        sections: JSON.stringify(templateConfig.sections),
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
      const payload = { title, data: JSON.stringify(pureData), templateId: savedTemplateId };
      if (currentResumeId) {
        await api.put(`/resumes/${currentResumeId}`, payload);
      } else {
        const res = await api.post('/resumes', payload);
        setResumeData({ ...data, templateConfig }, res.data.id, title, savedTemplateId);
      }
      markClean();
      setSnackbar({ open: true, message: 'Saved successfully', severity: 'success' });
      loadResumeList();
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Failed to save';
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
      const parsed = JSON.parse(res.data.data);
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
      setSnackbar({ open: true, message: 'Failed to load resume', severity: 'error' });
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
            ResumeBuilder
          </Typography>
          <TextField
            size="small"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            variant="standard"
            className="w-48"
          />
          <Button
            startIcon={<Add />}
            size="small"
            onClick={handleNew}
          >
            New
          </Button>
          <Button
            startIcon={<Save />}
            variant="contained"
            size="small"
            onClick={handleSave}
            disabled={saving || !isDirty}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
          <PdfExportButton />
          <PdfImportButton />

          {resumeList.length > 0 && (
            <Button size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
              My Resumes ({resumeList.length})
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
    </>
  );
}
