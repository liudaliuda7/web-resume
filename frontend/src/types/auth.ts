export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  name: string;
  encryptionEnabled: boolean;
  encryptionSalt: string | null;
}

export interface User {
  email: string;
  name: string;
}
