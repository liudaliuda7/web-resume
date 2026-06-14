'use client';

import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, Chip, Divider, List, ListItem, ListItemIcon, ListItemText,
} from '@mui/material';
import { Security, Extension, Wifi, Notifications, Visibility } from '@mui/icons-material';
import { PluginManifest, PluginPermission } from '@/types/plugin';

interface PluginDetailDialogProps {
  plugin: PluginManifest | null;
  installed: boolean;
  onClose: () => void;
  onInstall: () => void;
}

const PERMISSION_INFO: Record<PluginPermission, { icon: React.ReactNode; label: string; desc: string }> = {
  'resume:read': { icon: <Visibility />, label: '读取简历', desc: '读取你的简历内容用于投递' },
  'credentials:store': { icon: <Security />, label: '存储凭证', desc: '安全存储平台登录授权信息' },
  'network:external': { icon: <Wifi />, label: '外部网络', desc: '向第三方平台发送网络请求' },
  'browser:dom': { icon: <Extension />, label: '浏览器操作', desc: '通过浏览器扩展操作页面元素' },
  'notifications:send': { icon: <Notifications />, label: '发送通知', desc: '在应用内展示通知消息' },
};

export default function PluginDetailDialog({ plugin, installed, onClose, onInstall }: PluginDetailDialogProps) {
  if (!plugin) return null;

  return (
    <Dialog open={!!plugin} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>{plugin.name}</Typography>
        <Typography variant="caption" color="text.secondary">
          {plugin.author} · v{plugin.version} · {plugin.executionMode}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {plugin.description}
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
          所需权限
        </Typography>
        <List dense>
          {plugin.permissions.map((perm) => {
            const info = PERMISSION_INFO[perm];
            return (
              <ListItem key={perm} disablePadding sx={{ mb: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {info?.icon || <Security />}
                </ListItemIcon>
                <ListItemText
                  primary={info?.label || perm}
                  secondary={info?.desc}
                  slotProps={{
                    primary: { variant: 'body2', sx: { fontWeight: 500 } },
                    secondary: { variant: 'caption' },
                  }}
                />
              </ListItem>
            );
          })}
        </List>

        {plugin.oauth && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              OAuth 授权
            </Typography>
            <Typography variant="body2" color="text.secondary">
              此插件需要你授权连接 {plugin.oauth.provider} 账号。
              授权范围: {plugin.oauth.scopes.join(', ')}
            </Typography>
          </>
        )}

        {plugin.executionMode === 'extension' && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ p: 1.5, bgcolor: 'warning.50', borderRadius: 1, border: '1px solid', borderColor: 'warning.200' }}>
              <Typography variant="body2" color="warning.dark">
                此插件需要安装配套的 Chrome 浏览器扩展才能正常工作。
              </Typography>
            </Box>
          </>
        )}

        {plugin.settings && plugin.settings.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              可配置项
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {plugin.settings.map((s) => (
                <Chip key={s.key} label={s.label} size="small" variant="outlined" />
              ))}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>关闭</Button>
        {!installed && (
          <Button variant="contained" onClick={() => { onInstall(); onClose(); }}>
            安装插件
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
