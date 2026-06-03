'use client';

import { AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem, TextField, Snackbar, Alert } from '@mui/material';
import { AccountCircle, Save, Add, PictureAsPdf, Upload } from '@mui/icons-material';
import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useResumeStore } from '@/store/useResumeStore';
import api from '@/lib/api';
import { ResumeData } from '@/types/resume';
import { PdfExportButton } from '@/components/common/PdfExportButton';
import { PdfImportButton } from '@/components/common/PdfImportButton';

export function Header() {
  const { user, logout } = useAuthStore();
  const { currentResumeId, title, data, isDirty, setTitle, setResumeData, resetToEmpty, markClean, resumeList, setResumeList } = useResumeStore();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { title, data: JSON.stringify(data) };
      if (currentResumeId) {
        await api.put(`/resumes/${currentResumeId}`, payload);
      } else {
        const res = await api.post('/resumes', payload);
        setResumeData(data, res.data.id, title);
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
      const parsed: ResumeData = JSON.parse(res.data.data);
      setResumeData(parsed, res.data.id, res.data.title);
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
