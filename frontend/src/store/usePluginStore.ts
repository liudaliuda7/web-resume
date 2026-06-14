import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import api from '@/lib/api';
import { InstalledPlugin, PluginManifest, PluginStatus, PluginExecuteResult, PluginExecutionLog } from '@/types/plugin';
import { getBuiltinPlugins } from '@/lib/plugins/registry';
import { extensionBridge } from '@/lib/plugins/extensionBridge';

interface PluginState {
  plugins: InstalledPlugin[];
  marketplacePlugins: PluginManifest[];
  executionLogs: PluginExecutionLog[];
  marketplaceLoading: boolean;
  extensionConnected: boolean;

  fetchMarketplace: () => Promise<void>;
  fetchInstalled: () => Promise<void>;
  fetchExecutionLogs: (pluginId: string) => Promise<void>;
  installPlugin: (pluginId: string) => Promise<void>;
  uninstallPlugin: (pluginId: string) => Promise<void>;
  activatePlugin: (pluginId: string) => Promise<void>;
  deactivatePlugin: (pluginId: string) => Promise<void>;
  updatePluginSettings: (pluginId: string, settings: Record<string, unknown>) => Promise<void>;
  executePlugin: (pluginId: string, action: string, payload?: unknown) => Promise<PluginExecuteResult>;
  checkExtensionStatus: () => Promise<void>;
  setPluginStatus: (pluginId: string, status: PluginStatus, error?: string) => void;
  setOAuthConnected: (pluginId: string, connected: boolean) => void;
}

export const usePluginStore = create<PluginState>()(
  immer((set, get) => ({
    plugins: [],
    marketplacePlugins: [],
    executionLogs: [],
    marketplaceLoading: false,
    extensionConnected: false,

    fetchMarketplace: async () => {
      set((state) => { state.marketplaceLoading = true; });
      try {
        const res = await api.get('/plugins/marketplace');
        const serverPlugins: PluginManifest[] = res.data;
        const builtins = getBuiltinPlugins();
        const allPlugins = [...builtins];
        serverPlugins.forEach((sp) => {
          if (!allPlugins.find((p) => p.id === sp.id)) {
            allPlugins.push(sp);
          }
        });
        set((state) => { state.marketplacePlugins = allPlugins; });
      } catch {
        set((state) => { state.marketplacePlugins = getBuiltinPlugins(); });
      } finally {
        set((state) => { state.marketplaceLoading = false; });
      }
    },

    fetchInstalled: async () => {
      try {
        const res = await api.get('/plugins/installed');
        set((state) => { state.plugins = res.data; });
      } catch {
        // offline fallback: keep current state
      }
    },

    fetchExecutionLogs: async (pluginId: string) => {
      try {
        const res = await api.get(`/plugins/${pluginId}/logs`);
        set((state) => { state.executionLogs = res.data; });
      } catch {
        // ignore
      }
    },

    installPlugin: async (pluginId: string) => {
      const res = await api.post('/plugins/install', { pluginId });
      const installed: InstalledPlugin = res.data;
      set((state) => {
        state.plugins.push(installed);
      });
    },

    uninstallPlugin: async (pluginId: string) => {
      await api.delete(`/plugins/${pluginId}`);
      set((state) => {
        state.plugins = state.plugins.filter((p) => p.id !== pluginId);
      });
    },

    activatePlugin: async (pluginId: string) => {
      await api.post(`/plugins/${pluginId}/activate`);
      set((state) => {
        const plugin = state.plugins.find((p) => p.id === pluginId);
        if (plugin) plugin.status = 'active';
      });
    },

    deactivatePlugin: async (pluginId: string) => {
      await api.post(`/plugins/${pluginId}/deactivate`);
      set((state) => {
        const plugin = state.plugins.find((p) => p.id === pluginId);
        if (plugin) plugin.status = 'disabled';
      });
    },

    updatePluginSettings: async (pluginId: string, settings: Record<string, unknown>) => {
      await api.put(`/plugins/${pluginId}/settings`, { settings });
      set((state) => {
        const plugin = state.plugins.find((p) => p.id === pluginId);
        if (plugin) plugin.settings = { ...plugin.settings, ...settings };
      });
    },

    executePlugin: async (pluginId: string, action: string, payload?: unknown) => {
      const res = await api.post(`/plugins/${pluginId}/execute`, { action, payload });
      const result: PluginExecuteResult = res.data;
      set((state) => {
        const plugin = state.plugins.find((p) => p.id === pluginId);
        if (plugin) {
          plugin.lastUsedAt = new Date().toISOString();
          if (!result.success && result.error) {
            plugin.lastError = result.error;
          }
        }
      });
      return result;
    },

    checkExtensionStatus: async () => {
      extensionBridge.init();
      const connected = await extensionBridge.ping();
      set((state) => { state.extensionConnected = connected; });
    },

    setPluginStatus: (pluginId: string, status: PluginStatus, error?: string) => {
      set((state) => {
        const plugin = state.plugins.find((p) => p.id === pluginId);
        if (plugin) {
          plugin.status = status;
          if (error) plugin.lastError = error;
        }
      });
    },

    setOAuthConnected: (pluginId: string, connected: boolean) => {
      set((state) => {
        const plugin = state.plugins.find((p) => p.id === pluginId);
        if (plugin) plugin.oauthConnected = connected;
      });
    },
  }))
);
