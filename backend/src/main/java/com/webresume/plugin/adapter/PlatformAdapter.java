package com.webresume.plugin.adapter;

import com.webresume.plugin.dto.PluginExecuteResponse;
import java.util.Map;

public interface PlatformAdapter {
    String getPlatformId();
    PluginExecuteResponse submit(Long userId, String resumeJson, Map<String, Object> options);
    String getAuthorizationUrl(Long userId, String state);
    void handleOAuthCallback(Long userId, String code, String state);
    boolean isConnected(Long userId);
    void disconnect(Long userId);
}
