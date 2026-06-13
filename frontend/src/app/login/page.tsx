'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TextField, Button, Paper, Typography, Box, Alert, Link as MuiLink, Divider, CircularProgress } from '@mui/material';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { AuthResponse } from '@/types/auth';
import { keyManager } from '@/lib/crypto/keyManager';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const router = useRouter();
  const { isAuthenticated, isLoading, login, markEncryptionReady } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/editor');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/login', { email, password });
      const { token, encryptionEnabled, encryptionSalt } = res.data;

      if (encryptionEnabled && encryptionSalt) {
        await keyManager.initialize(password, encryptionSalt);
      }

      login(
        token,
        { email: res.data.email, name: res.data.name },
        { enabled: encryptionEnabled, salt: encryptionSalt }
      );

      if (encryptionEnabled) {
        markEncryptionReady();
      }

      router.replace('/editor');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTestLogin = async () => {
    setError('');
    setTestLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/test-login');
      login(
        res.data.token,
        { email: res.data.email, name: res.data.name },
        { enabled: res.data.encryptionEnabled, salt: res.data.encryptionSalt }
      );
      router.replace('/editor');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Test login failed');
    } finally {
      setTestLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Box className="min-h-screen flex items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Paper className="w-full max-w-md p-8">
        <Typography variant="h5" className="mb-6 text-center font-bold">
          Sign In
        </Typography>
        {error && <Alert severity="error" className="mb-4">{error}</Alert>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Box>
            <Typography variant="body2" className="mb-1 font-medium text-gray-700">
              Email
            </Typography>
            <TextField
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              placeholder="Enter your email"
              variant="outlined"
              size="small"
            />
          </Box>
          <Box>
            <Typography variant="body2" className="mb-1 font-medium text-gray-700">
              Password
            </Typography>
            <TextField
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              placeholder="Enter your password"
              variant="outlined"
              size="small"
            />
          </Box>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            fullWidth
            className="mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
        <Box className="mt-3 p-3 bg-gray-50 rounded border border-gray-200">
          <Typography variant="body2" color="text.secondary">
            Test Account: <strong>test@example.com</strong> / <strong>test123456</strong>
          </Typography>
        </Box>
        <Box className="my-4">
          <Divider>
            <Typography variant="body2" color="text.secondary" className="px-2">
              or
            </Typography>
          </Divider>
        </Box>
        <Button
          variant="outlined"
          size="large"
          disabled={testLoading}
          fullWidth
          onClick={handleTestLogin}
        >
          {testLoading ? 'Signing in...' : 'Test Account Login'}
        </Button>
        <Box className="mt-4 text-center">
          <Typography variant="body2">
            Don&apos;t have an account?{' '}
            <MuiLink component={Link} href="/register">
              Sign up
            </MuiLink>
          </Typography>
        </Box>
      </Paper>
    </div>
  );
}
