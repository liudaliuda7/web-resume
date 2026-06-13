import { deriveKey } from './encryption';

let cryptoKey: CryptoKey | null = null;
let encryptionSalt: string | null = null;
let encryptionEnabled = false;

export const keyManager = {
  isReady(): boolean {
    return cryptoKey !== null;
  },

  isEncryptionEnabled(): boolean {
    return encryptionEnabled;
  },

  getKey(): CryptoKey {
    if (!cryptoKey) {
      throw new Error('Encryption key not available. Please unlock first.');
    }
    return cryptoKey;
  },

  getSalt(): string | null {
    return encryptionSalt;
  },

  async initialize(password: string, salt: string): Promise<void> {
    cryptoKey = await deriveKey(password, salt);
    encryptionSalt = salt;
    encryptionEnabled = true;
  },

  setEncryptionStatus(enabled: boolean, salt: string | null): void {
    encryptionEnabled = enabled;
    encryptionSalt = salt;
  },

  clear(): void {
    cryptoKey = null;
    encryptionSalt = null;
    encryptionEnabled = false;
  },
};
