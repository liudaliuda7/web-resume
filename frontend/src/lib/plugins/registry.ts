import { PluginManifest } from '@/types/plugin';

const BUILTIN_PLUGINS: PluginManifest[] = [
  {
    id: 'linkedin-submitter',
    name: 'LinkedIn 一键投递',
    version: '1.0.0',
    description: '通过 LinkedIn 官方 API 一键投递简历，支持 OAuth 授权登录和简历格式自动转换。',
    author: 'WebResume Official',
    icon: '/icons/plugin-linkedin.svg',
    executionMode: 'api',
    permissions: ['resume:read', 'credentials:store', 'network:external', 'notifications:send'],
    platforms: ['linkedin'],
    oauth: {
      provider: 'linkedin',
      authorizationUrl: 'https://www.linkedin.com/oauth/v2/authorization',
      tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
      scopes: ['openid', 'profile', 'email', 'w_member_social'],
      pkce: true,
    },
    settings: [
      {
        key: 'defaultLocale',
        label: '投递语言',
        type: 'select',
        options: ['en', 'zh'],
        default: 'en',
        required: true,
      },
      {
        key: 'includeProfilePhoto',
        label: '包含头像',
        type: 'boolean',
        default: true,
        required: false,
      },
    ],
  },
  {
    id: 'boss-zhipin-submitter',
    name: 'BOSS 直聘一键投递',
    version: '1.0.0',
    description: '通过浏览器扩展自动填写 BOSS 直聘简历表单，支持一键同步和批量投递。需要安装配套 Chrome 扩展。',
    author: 'WebResume Official',
    icon: '/icons/plugin-boss-zhipin.svg',
    executionMode: 'extension',
    permissions: ['resume:read', 'browser:dom', 'notifications:send'],
    platforms: ['boss-zhipin'],
    settings: [
      {
        key: 'autoFillGreeting',
        label: '自动填写打招呼语',
        type: 'boolean',
        default: true,
        required: false,
      },
      {
        key: 'greetingTemplate',
        label: '打招呼模板',
        type: 'string',
        default: '您好，我对这个职位很感兴趣，请查看我的简历。',
        required: false,
      },
    ],
  },
];

export function getBuiltinPlugins(): PluginManifest[] {
  return BUILTIN_PLUGINS;
}

export function getBuiltinPlugin(pluginId: string): PluginManifest | undefined {
  return BUILTIN_PLUGINS.find((p) => p.id === pluginId);
}
