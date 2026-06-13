'use client';

import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, Box, Alert, CircularProgress, LinearProgress,
} from '@mui/material';
import { keyManager } from '@/lib/crypto/keyManager';
import { generateSalt, deriveKey, encrypt, decrypt, isEncrypted, decryptKeyMaterial, encryptKeyMaterial, hashRecoveryKey, generateRecoveryKey } from '@/lib/crypto/encryption';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { EncryptionStatus } from '@/types/encryption';
import { encodeToBase64, decodeFromBase64 } from '@/lib/base64';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function RecoveryDialog({ open, onClose }: Props) {
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [newRecoveryKey, setNewRecoveryKey] = useState('');
  const { markEncryptionReady } = useAuth();

  const handleRecover = async () => {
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
      const statusRes = await api.get<EncryptionStatus>('/auth/encryption-status');
      const { salt: oldSalt, recoveryKeyEncryptedMaster } = statusRes.data;

      if (!recoveryKeyEncryptedMaster || !oldSalt) {
        throw new Error('恢复密钥未配置');
      }
      setProgress(10);

      const oldKey = await decryptKeyMaterial(recoveryKeyEncryptedMaster, recoveryKey, oldSalt);
      setProgress(20);

      const newSalt = generateSalt();
      const newKey = await deriveKey(newPassword, newSalt);
      setProgress(30);

      const listRes = await api.get('/resumes?full=true');
      const resumes = listRes.data;
      setProgress(40);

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
        setProgress(40 + Math.round((i / resumes.length) * 30));
      }

      if (batchItems.length > 0) {
        await api.put('/resumes/batch', { items: batchItems });
      }
      setProgress(80);

      const rk = generateRecoveryKey();
      setNewRecoveryKey(rk);
      const recoveryHash = await hashRecoveryKey(rk);
      const encryptedMaster = await encryptKeyMaterial(newKey, rk);

      await api.post('/auth/recover', {
        email: '', // filled by interceptor / current user
        recoveryKey: await hashRecoveryKey(recoveryKey),
        newPassword,
        newSalt,
        newRecoveryKeyEncryptedMaster: encryptedMaster,
        newRecoveryKeyHash: recoveryHash,
      });
      setProgress(95);

      await keyManager.initialize(newPassword, newSalt);
      localStorage.setItem('web-resume-encryption-meta', JSON.stringify({ enabled: true, salt: newSalt }));
      markEncryptionReady();

      setProgress(100);
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || '恢复失败，请检查恢复密钥是否正确');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setRecoveryKey('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess(false);
    setNewRecoveryKey('');
    setProgress(0);
    onClose();
  };

  return (
    <Dialog open={open} maxWidth="sm" fullWidth onClose={handleClose}>
      <DialogTitle>使用恢复密钥恢复数据</DialogTitle>
      <DialogContent>
        {success ? (
          <Box className="mt-2">
            <Alert severity="success" className="mb-4">
              数据恢复成功！所有简历已重新加密。
            </Alert>
            <Typography variant="body2" className="mb-2">
              新的恢复密钥（请安全保存）：
            </Typography>
            <Box className="p-3 bg-gray-100 rounded font-mono text-center text-lg">
              {newRecoveryKey}
            </Box>
          </Box>
        ) : (
          <Box className="flex flex-col gap-4 mt-2">
            <Typography variant="body2" color="text.secondary">
              输入您在设置加密时保存的恢复密钥，以及新的登录密码。数据将被重新加密。
            </Typography>
            <TextField
              label="恢复密钥"
              fullWidth
              size="small"
              placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
              value={recoveryKey}
              onChange={(e) => setRecoveryKey(e.target.value)}
              disabled={loading}
              slotProps={{ input: { style: { fontFamily: 'monospace' } } }}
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
                  正在恢复并重新加密数据... {progress}%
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
            onClick={handleRecover}
            disabled={loading || !recoveryKey || !newPassword || !confirmPassword}
          >
            {loading ? <CircularProgress size={20} /> : '恢复数据'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
