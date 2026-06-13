'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TextField, Button, Paper, Typography, Box, Alert, CircularProgress } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useAuth } from '@/context/AuthContext';
import { keyManager } from '@/lib/crypto/keyManager';
import api from '@/lib/api';
import { EncryptionStatus } from '@/types/encryption';

export default function UnlockPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { isAuthenticated, isEncryptionEnabled, isEncryptionReady, markEncryptionReady, logout } = useAuth();

  if (!isAuthenticated) {
    router.replace('/login');
    return null;
  }

  if (!isEncryptionEnabled || isEncryptionReady) {
    router.replace('/editor');
    return null;
  }

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let salt = keyManager.getSalt();

      if (!salt) {
        const res = await api.get<EncryptionStatus>('/auth/encryption-status');
        salt = res.data.salt;
      }

      if (!salt) {
        setError('Encryption not configured. Please contact support.');
        setLoading(false);
        return;
      }

      await keyManager.initialize(password, salt);
      markEncryptionReady();
      router.replace('/editor');
    } catch {
      setError('Incorrect password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Paper className="w-full max-w-md p-8">
        <Box className="flex flex-col items-center mb-6">
          <LockOutlinedIcon sx={{ fontSize: 48 }} color="primary" />
          <Typography variant="h5" className="mt-3 font-bold">
            Unlock Your Data
          </Typography>
          <Typography variant="body2" color="text.secondary" className="mt-2 text-center">
            Your session is active but your encryption key needs to be re-derived. Enter your password to unlock.
          </Typography>
        </Box>

        {error && <Alert severity="error" className="mb-4">{error}</Alert>}

        <form onSubmit={handleUnlock} className="flex flex-col gap-4">
          <TextField
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
            placeholder="Enter your password"
            variant="outlined"
            size="small"
            autoFocus
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            fullWidth
          >
            {loading ? <CircularProgress size={24} /> : 'Unlock'}
          </Button>
        </form>

        <Box className="mt-4 text-center">
          <Button variant="text" size="small" onClick={handleLogout}>
            Sign out instead
          </Button>
        </Box>
      </Paper>
    </div>
  );
}
