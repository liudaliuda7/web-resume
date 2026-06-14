export type PluginExecutionMode = 'api' | 'extension' | 'hybrid';

export type PluginStatus = 'available' | 'installed' | 'active' | 'disabled' | 'error';

export type PluginPermission =
  | 'resume:read'
  | 'credentials:store'
  | 'network:external'
  | 'browser:dom'
  | 'notifications:send';

export interface OAuthConfig {
  provider: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: string[];
  pkce: boolean;
}

export interface PluginSettingDef {
  key: string;
  label: string;
  type: 'string' | 'boolean' | 'select';
  options?: string[];
  default?: unknown;
  required: boolean;
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  icon: string;
  executionMode: PluginExecutionMode;
  permissions: PluginPermission[];
  platforms: string[];
  oauth?: OAuthConfig;
  settings?: PluginSettingDef[];
}

export interface InstalledPlugin {
  id: string;
  manifest: PluginManifest;
  status: PluginStatus;
  installedAt: string;
  settings: Record<string, unknown>;
  oauthConnected: boolean;
  lastError?: string;
  lastUsedAt?: string;
}

export interface PluginExecuteResult {
  success: boolean;
  message?: string;
  platformJobId?: string;
  error?: string;
  retryAfterMs?: number;
}

export type PluginErrorCode =
  | 'OAUTH_EXPIRED'
  | 'RATE_LIMITED'
  | 'EXTENSION_DISCONNECTED'
  | 'PLATFORM_ERROR'
  | 'PERMISSION_DENIED'
  | 'SANDBOX_VIOLATION'
  | 'TIMEOUT'
  | 'NETWORK_ERROR';

export interface PluginError {
  code: PluginErrorCode;
  message: string;
  pluginId: string;
  retryable: boolean;
  retryAfterMs?: number;
}

export interface PluginExecutionLog {
  id: number;
  pluginId: string;
  action: string;
  status: 'success' | 'failed' | 'rate-limited';
  errorMessage?: string;
  durationMs: number;
  executedAt: string;
}
