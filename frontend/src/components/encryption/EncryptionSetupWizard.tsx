'use client';

import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box, Stepper, Step, StepLabel,
  CircularProgress, Alert, TextField, Paper,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { keyManager } from '@/lib/crypto/keyManager';
import { generateSalt, deriveKey, encrypt, generateRecoveryKey, encryptKeyMaterial, hashRecoveryKey } from '@/lib/crypto/encryption';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { encodeToBase64, decodeFromBase64 } from '@/lib/base64';

interface Props {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}

const steps = ['了解加密', '生成恢复密钥', '加密数据'];

export default function EncryptionSetupWizard({ open, onClose, onComplete }: Props) {
  const [activeStep, setActiveStep] = useState(0);
  const [recoveryKey, setRecoveryKey] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { markEncryptionReady } = useAuth();

  const handleNext = async () => {
    if (activeStep === 0) {
      const rk = generateRecoveryKey();
      setRecoveryKey(rk);
      setActiveStep(1);
    } else if (activeStep === 1) {
      const lastSegment = recoveryKey.split('-').pop() || '';
      if (confirmInput.toUpperCase() !== lastSegment) {
        setError('确认码不匹配，请输入恢复密钥的最后一段');
        return;
      }
      setError('');
      setActiveStep(2);
      await performEncryption();
    }
  };

  const performEncryption = async () => {
    setLoading(true);
    setError('');
    try {
      const salt = generateSalt();
      const password = await getPasswordFromKeyManager();

      const key = await deriveKey(password, salt);
      const recoveryHash = await hashRecoveryKey(recoveryKey);
      const encryptedMaster = await encryptKeyMaterial(key, recoveryKey);

      const listRes = await api.get('/resumes?full=true');
      const resumes = listRes.data;

      if (resumes.length > 0) {
        const batchItems = [];
        for (const resume of resumes) {
          if (resume.data) {
            const plaintext = decodeFromBase64(resume.data);
            const encrypted = await encrypt(plaintext, key);
            batchItems.push({ id: resume.id, data: encodeToBase64(encrypted) });
          }
        }
        if (batchItems.length > 0) {
          await api.put('/resumes/batch', { items: batchItems });
        }
      }

      await api.post('/auth/setup-encryption', {
        salt,
        recoveryKeyEncryptedMaster: encryptedMaster,
        recoveryKeyHash: recoveryHash,
      });

      await keyManager.initialize(password, salt);
      markEncryptionReady();

      localStorage.setItem('web-resume-encryption-meta', JSON.stringify({ enabled: true, salt }));

      onComplete();
    } catch (err: any) {
      setError(err?.message || '加密设置失败');
    } finally {
      setLoading(false);
    }
  };

  async function getPasswordFromKeyManager(): Promise<string> {
    const input = document.createElement('input');
    return new Promise((resolve) => {
      const pwd = (window as any).__encryptionSetupPassword;
      if (pwd) {
        resolve(pwd);
      } else {
        const value = prompt('请输入您的登录密码以设置加密：');
        resolve(value || '');
      }
    });
  }

  return (
    <Dialog open={open} maxWidth="sm" fullWidth onClose={onClose}>
      <DialogTitle>
        <Box className="flex items-center gap-2">
          <LockOutlinedIcon color="primary" />
          <Typography variant="h6">设置零知识加密</Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Stepper activeStep={activeStep} className="mb-6 mt-2">
          {steps.map((label) => (
            <Step key={label}><StepLabel>{label}</StepLabel></Step>
          ))}
        </Stepper>

        {activeStep === 0 && (
          <Box>
            <Typography variant="body1" className="mb-4">
              零知识加密将保护您的简历数据。启用后：
            </Typography>
            <Box component="ul" className="list-disc pl-6 space-y-2">
              <Typography component="li" variant="body2">
                简历内容在浏览器端加密后再上传服务器
              </Typography>
              <Typography component="li" variant="body2">
                服务端无法读取您的简历内容
              </Typography>
              <Typography component="li" variant="body2">
                加密密钥从您的登录密码派生，无需记忆额外密码
              </Typography>
              <Typography component="li" variant="body2">
                系统将生成恢复密钥，用于密码遗忘时恢复数据
              </Typography>
            </Box>
            <Alert severity="warning" className="mt-4">
              注意：启用加密后，协作编辑功能将不可用。
            </Alert>
          </Box>
        )}

        {activeStep === 1 && (
          <Box>
            <Typography variant="body1" className="mb-3">
              请安全保存以下恢复密钥。如果您忘记密码，这是恢复数据的唯一方式。
            </Typography>
            <Paper variant="outlined" className="p-4 text-center mb-4 bg-gray-50">
              <Typography variant="h6" sx={{ fontFamily: 'monospace', letterSpacing: 1 }}>
                {recoveryKey}
              </Typography>
            </Paper>
            <Alert severity="error" className="mb-4">
              请立即将此恢复密钥保存到安全的地方。关闭此对话框后将无法再次查看。
            </Alert>
            <Typography variant="body2" className="mb-2">
              请输入恢复密钥的最后一段以确认您已保存：
            </Typography>
            <TextField
              size="small"
              fullWidth
              placeholder={`请输入最后一段（${recoveryKey.split('-').length} 段中的最后段）`}
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
            />
            {error && <Alert severity="error" className="mt-2">{error}</Alert>}
          </Box>
        )}

        {activeStep === 2 && (
          <Box className="text-center py-4">
            {loading ? (
              <>
                <CircularProgress className="mb-4" />
                <Typography>正在加密您的数据...</Typography>
              </>
            ) : error ? (
              <Alert severity="error">{error}</Alert>
            ) : (
              <>
                <Typography variant="h6" color="success.main" className="mb-2">
                  加密设置完成！
                </Typography>
                <Typography variant="body2">
                  您的所有简历数据已加密保护。
                </Typography>
              </>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        {activeStep < 2 && (
          <>
            <Button onClick={onClose}>稍后再说</Button>
            <Button variant="contained" onClick={handleNext} disabled={activeStep === 1 && !confirmInput}>
              {activeStep === 0 ? '下一步' : '确认并加密'}
            </Button>
          </>
        )}
        {activeStep === 2 && !loading && (
          <Button variant="contained" onClick={onComplete}>完成</Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
