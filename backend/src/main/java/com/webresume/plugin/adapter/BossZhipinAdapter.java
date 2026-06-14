package com.webresume.plugin.adapter;

import com.webresume.plugin.dto.PluginExecuteResponse;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class BossZhipinAdapter implements PlatformAdapter {

    @Override
    public String getPlatformId() {
        return "boss-zhipin";
    }

    @Override
    public PluginExecuteResponse submit(Long userId, String resumeJson, Map<String, Object> options) {
        // BOSS 直聘 has no public API — submission is handled by the browser extension.
        // The backend coordinates by storing resume data for the extension to pick up.
        return PluginExecuteResponse.success(
            "Resume data prepared for BOSS直聘. The browser extension will complete the submission."
        );
    }

    @Override
    public String getAuthorizationUrl(Long userId, String state) {
        // BOSS 直聘 doesn't use OAuth — login is handled in-browser by the extension
        return null;
    }

    @Override
    public void handleOAuthCallback(Long userId, String code, String state) {
        // No-op for extension-based platforms
    }

    @Override
    public boolean isConnected(Long userId) {
        // Extension-based: "connected" means the extension is installed (checked client-side)
        return true;
    }

    @Override
    public void disconnect(Long userId) {
        // No-op for extension-based platforms
    }
}
