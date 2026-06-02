'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TextField, Button, Paper, Typography, Box, Alert, Link as MuiLink } from '@mui/material';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { AuthResponse } from '@/types/auth';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/register', { name, email, password });
      login(res.data.token, { email: res.data.email, name: res.data.name });
      router.push('/editor');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Paper className="w-full max-w-md p-8">
        <Typography variant="h5" className="mb-6 text-center font-bold">
          Create Account
        </Typography>
        {error && <Alert severity="error" className="mb-4">{error}</Alert>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextField
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
            helperText="At least 6 characters"
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            fullWidth
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>
        <Box className="mt-4 text-center">
          <Typography variant="body2">
            Already have an account?{' '}
            <MuiLink component={Link} href="/login">
              Sign in
            </MuiLink>
          </Typography>
        </Box>
      </Paper>
    </div>
  );
}
