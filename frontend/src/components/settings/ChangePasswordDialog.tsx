'use client';

import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, Box, Alert, CircularProgress, LinearProgress,
} from '@mui/material';
import { keyManager } from '@/lib/crypto/keyManager';
import { generateSalt, deriveKey, encrypt, decrypt, isEncrypted, encryptKeyMaterial, hashRecoveryKey, generateRecoveryKey } from '@/lib/crypto/encryption';
import api from '@/lib/api';
import { encodeToBase64, decodeFromBase64 } from '@/lib/base64';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ChangePasswordDialog({ open, onClose }: Props) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (newPassword !== confirmPassword) {
      setError('新密码不一致');
      return;
    }
    if (newPassword.length < 6) {
      setError('密码至少 6 个字符');
      return;
    }

    setLoading(true);
    setError('');
    setProgress(0);

    try {
      const currentSalt = keyManager.getSalt();
      if (!currentSalt) throw new Error('No encryption salt found');

      setProgress(10);
      const oldKey = await deriveKey(currentPassword, currentSalt);

      const newSalt = generateSalt();
      const newKey = await deriveKey(newPassword, newSalt);
      setProgress(20);

      const listRes = await api.get('/resumes?full=true');
      const resumes = listRes.data;
      setProgress(30);

      const batchItems = [];
      for (let i = 0; i < resumes.length; i++) {
        const resume = resumes[i];
        if (resume.data) {
          const rawStr = decodeFromBase64(resume.data);
          if (isEncrypted(rawStr)) {
            const decrypted = await decrypt(rawStr, oldKey);
            const reEncrypted = await encrypt(decrypted, newKey);
            batchItems.push({ id: resume.id, data: encodeToBase64(reEncrypted) });
          }
        }
        setProgress(30 + Math.round((i / resumes.length) * 40));
      }

      if (batchItems.length > 0) {
        await api.put('/resumes/batch', { items: batchItems });
      }
      setProgress(80);

      const newRecoveryKey = generateRecoveryKey();
      const recoveryHash = await hashRecoveryKey(newRecoveryKey);
      const encryptedMaster = await encryptKeyMaterial(newKey, newRecoveryKey);

      await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
        newSalt,
        recoveryKeyEncryptedMaster: encryptedMaster,
        recoveryKeyHash: recoveryHash,
      });
      setProgress(95);

      await keyManager.initialize(newPassword, newSalt);
      localStorage.setItem('web-resume-encryption-meta', JSON.stringify({ enabled: true, salt: newSalt }));

      setProgress(100);
      setSuccess(true);

      alert(`密码修改成功！新的恢复密钥：\n\n${newRecoveryKey}\n\n请妥善保存此恢复密钥。`);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || '密码修改失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess(false);
    setProgress(0);
    onClose();
  };

  return (
    <Dialog open={open} maxWidth="sm" fullWidth onClose={handleClose}>
      <DialogTitle>修改密码</DialogTitle>
      <DialogContent>
        {success ? (
          <Alert severity="success" className="mt-2">
            密码修改成功！所有简历数据已重新加密。
          </Alert>
        ) : (
          <Box className="flex flex-col gap-4 mt-2">
            <Typography variant="body2" color="text.secondary">
              修改密码将同时重新加密所有简历数据。这可能需要一些时间。
            </Typography>
            <TextField
              label="当前密码"
              type="password"
              fullWidth
              size="small"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={loading}
            />
            <TextField
              label="新密码"
              type="password"
              fullWidth
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={loading}
            />
            <TextField
              label="确认新密码"
              type="password"
              fullWidth
              size="small"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
            />
            {loading && (
              <Box>
                <LinearProgress variant="determinate" value={progress} />
                <Typography variant="caption" className="mt-1">
                  正在重新加密数据... {progress}%
                </Typography>
              </Box>
            )}
            {error && <Alert severity="error">{error}</Alert>}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          {success ? '关闭' : '取消'}
        </Button>
        {!success && (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading || !currentPassword || !newPassword || !confirmPassword}
          >
            {loading ? <CircularProgress size={20} /> : '确认修改'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
