'use client';

import { AuthGuard } from '@/components/layout/AuthGuard';
import PluginMarketplace from '@/components/plugins/PluginMarketplace';

export default function PluginsPage() {
  return (
    <AuthGuard>
      <PluginMarketplace />
    </AuthGuard>
  );
}
