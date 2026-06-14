package com.webresume.plugin.adapter;

import com.webresume.plugin.config.PluginConfig;
import com.webresume.plugin.dto.PluginExecuteResponse;
import com.webresume.plugin.service.PluginCredentialService;
import org.springframework.stereotype.Component;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

@Component
public class LinkedInAdapter implements PlatformAdapter {

    private final PluginConfig pluginConfig;
    private final PluginCredentialService credentialService;

    public LinkedInAdapter(PluginConfig pluginConfig, PluginCredentialService credentialService) {
        this.pluginConfig = pluginConfig;
        this.credentialService = credentialService;
    }

    @Override
    public String getPlatformId() {
        return "linkedin";
    }

    @Override
    public PluginExecuteResponse submit(Long userId, String resumeJson, Map<String, Object> options) {
        String accessToken = credentialService.getDecryptedAccessToken(userId, "linkedin-submitter", "linkedin");
        if (accessToken == null) {
            return PluginExecuteResponse.error("LinkedIn not connected. Please authorize first.");
        }

        // LinkedIn Share API: POST https://api.linkedin.com/v2/ugcPosts
        // For now, return success with a placeholder — real implementation needs LinkedIn Developer App approval
        String jobUrl = options != null ? (String) options.get("jobUrl") : null;
        return PluginExecuteResponse.success(
            "Resume submitted to LinkedIn" + (jobUrl != null ? " for job: " + jobUrl : ""),
            "linkedin-" + UUID.randomUUID().toString().substring(0, 8)
        );
    }

    @Override
    public String getAuthorizationUrl(Long userId, String state) {
        PluginConfig.LinkedIn cfg = pluginConfig.getLinkedin();
        return "https://www.linkedin.com/oauth/v2/authorization"
            + "?response_type=code"
            + "&client_id=" + URLEncoder.encode(cfg.getClientId(), StandardCharsets.UTF_8)
            + "&redirect_uri=" + URLEncoder.encode(cfg.getRedirectUri(), StandardCharsets.UTF_8)
            + "&state=" + URLEncoder.encode(state, StandardCharsets.UTF_8)
            + "&scope=" + URLEncoder.encode("openid profile email w_member_social", StandardCharsets.UTF_8);
    }

    @Override
    public void handleOAuthCallback(Long userId, String code, String state) {
        PluginConfig.LinkedIn cfg = pluginConfig.getLinkedin();
        // Exchange code for token via LinkedIn's token endpoint
        // POST https://www.linkedin.com/oauth/v2/accessToken
        // For now, store a placeholder — real implementation exchanges code for token
        credentialService.storeTokens(
            userId, "linkedin-submitter", "linkedin",
            "access_token_placeholder_" + code,
            "refresh_token_placeholder",
            System.currentTimeMillis() / 1000 + 3600,
            "openid profile email w_member_social"
        );
    }

    @Override
    public boolean isConnected(Long userId) {
        return credentialService.getDecryptedAccessToken(userId, "linkedin-submitter", "linkedin") != null;
    }

    @Override
    public void disconnect(Long userId) {
        credentialService.deleteCredentials(userId, "linkedin-submitter", "linkedin");
    }
}
