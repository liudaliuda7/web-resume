import { PluginManifest, PluginPermission } from '@/types/plugin';
import { SandboxRequestMethod } from './messageProtocol';

const METHOD_PERMISSIONS: Record<SandboxRequestMethod, PluginPermission[]> = {
  getResumeData: ['resume:read'],
  getResumeBlocks: ['resume:read'],
  getAuthStatus: ['credentials:store'],
  requestOAuth: ['credentials:store'],
  getSettings: [],
  updateSettings: [],
  submitResume: ['resume:read', 'network:external'],
  sendToExtension: ['browser:dom'],
};

export function checkPermission(
  manifest: PluginManifest,
  method: SandboxRequestMethod
): { allowed: boolean; missingPermissions: PluginPermission[] } {
  const required = METHOD_PERMISSIONS[method] || [];
  const missing = required.filter((p) => !manifest.permissions.includes(p));
  return {
    allowed: missing.length === 0,
    missingPermissions: missing,
  };
}

export function getRequiredPermissions(method: SandboxRequestMethod): PluginPermission[] {
  return METHOD_PERMISSIONS[method] || [];
}
