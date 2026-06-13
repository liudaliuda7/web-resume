'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@/types/auth';
import { keyManager } from '@/lib/crypto/keyManager';

const TOKEN_KEY = 'web-resume-token';
const USER_KEY = 'web-resume-user';
const ENCRYPTION_META_KEY = 'web-resume-encryption-meta';

interface EncryptionMeta {
  enabled: boolean;
  salt: string | null;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isEncryptionEnabled: boolean;
  isEncryptionReady: boolean;
  needsUnlock: boolean;
  login: (token: string, user: User, encryptionMeta?: EncryptionMeta) => void;
  logout: () => void;
  markEncryptionReady: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isEncryptionEnabled: false,
  isEncryptionReady: false,
  needsUnlock: false,
  login: () => {},
  logout: () => {},
  markEncryptionReady: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEncryptionEnabled, setIsEncryptionEnabled] = useState(false);
  const [isEncryptionReady, setIsEncryptionReady] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    const storedMeta = localStorage.getItem(ENCRYPTION_META_KEY);

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        setIsAuthenticated(true);

        if (storedMeta) {
          const meta: EncryptionMeta = JSON.parse(storedMeta);
          setIsEncryptionEnabled(meta.enabled);
          keyManager.setEncryptionStatus(meta.enabled, meta.salt);
          if (!meta.enabled) {
            setIsEncryptionReady(true);
          }
        } else {
          setIsEncryptionReady(true);
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(ENCRYPTION_META_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((newToken: string, newUser: User, encryptionMeta?: EncryptionMeta) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setIsAuthenticated(true);

    if (encryptionMeta) {
      localStorage.setItem(ENCRYPTION_META_KEY, JSON.stringify(encryptionMeta));
      setIsEncryptionEnabled(encryptionMeta.enabled);
      keyManager.setEncryptionStatus(encryptionMeta.enabled, encryptionMeta.salt);
      if (!encryptionMeta.enabled) {
        setIsEncryptionReady(true);
      }
    } else {
      setIsEncryptionReady(true);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ENCRYPTION_META_KEY);
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setIsEncryptionEnabled(false);
    setIsEncryptionReady(false);
    keyManager.clear();
  }, []);

  const markEncryptionReady = useCallback(() => {
    setIsEncryptionReady(true);
  }, []);

  const needsUnlock = isAuthenticated && isEncryptionEnabled && !isEncryptionReady;

  return (
    <AuthContext.Provider value={{
      token, user, isAuthenticated, isLoading,
      isEncryptionEnabled, isEncryptionReady, needsUnlock,
      login, logout, markEncryptionReady,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
