package com.webresume.plugin.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.webresume.entity.User;
import com.webresume.plugin.adapter.PlatformAdapter;
import com.webresume.plugin.dto.PluginExecuteResponse;
import com.webresume.plugin.dto.PluginResponse;
import com.webresume.plugin.entity.Plugin;
import com.webresume.plugin.entity.PluginExecutionLog;
import com.webresume.plugin.entity.UserPlugin;
import com.webresume.plugin.repository.PluginExecutionLogRepository;
import com.webresume.plugin.repository.PluginRepository;
import com.webresume.plugin.repository.UserPluginRepository;
import com.webresume.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PluginService {

    private final PluginRepository pluginRepository;
    private final UserPluginRepository userPluginRepository;
    private final PluginExecutionLogRepository executionLogRepository;
    private final PluginCredentialService credentialService;
    private final UserRepository userRepository;
    private final Map<String, PlatformAdapter> adapters;
    private final ObjectMapper objectMapper;

    public PluginService(
        PluginRepository pluginRepository,
        UserPluginRepository userPluginRepository,
        PluginExecutionLogRepository executionLogRepository,
        PluginCredentialService credentialService,
        UserRepository userRepository,
        List<PlatformAdapter> platformAdapters,
        ObjectMapper objectMapper
    ) {
        this.pluginRepository = pluginRepository;
        this.userPluginRepository = userPluginRepository;
        this.executionLogRepository = executionLogRepository;
        this.credentialService = credentialService;
        this.userRepository = userRepository;
        this.adapters = platformAdapters.stream()
            .collect(Collectors.toMap(PlatformAdapter::getPlatformId, a -> a));
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void initBuiltinPlugins() {
        registerBuiltinPlugin("linkedin-submitter", "LinkedIn 一键投递", "1.0.0",
            "通过 LinkedIn 官方 API 一键投递简历", "WebResume Official", "api",
            List.of("linkedin"));
        registerBuiltinPlugin("boss-zhipin-submitter", "BOSS 直聘一键投递", "1.0.0",
            "通过浏览器扩展自动填写 BOSS 直聘简历", "WebResume Official", "extension",
            List.of("boss-zhipin"));
    }

    private void registerBuiltinPlugin(String pluginId, String name, String version,
                                       String description, String author, String executionMode,
                                       List<String> platforms) {
        if (pluginRepository.findByPluginId(pluginId).isEmpty()) {
            Plugin plugin = new Plugin();
            plugin.setPluginId(pluginId);
            plugin.setName(name);
            plugin.setVersion(version);
            plugin.setDescription(description);
            plugin.setAuthor(author);
            plugin.setExecutionMode(executionMode);
            plugin.setVerified(true);
            plugin.setPublished(true);
            try {
                Map<String, Object> manifest = Map.of(
                    "id", pluginId, "name", name, "version", version,
                    "platforms", platforms, "executionMode", executionMode
                );
                plugin.setManifestJson(objectMapper.writeValueAsString(manifest));
            } catch (JsonProcessingException e) {
                plugin.setManifestJson("{}");
            }
            pluginRepository.save(plugin);
        }
    }

    public List<PluginResponse> getMarketplace() {
        return pluginRepository.findByPublishedTrue().stream()
            .map(this::toMarketplaceResponse)
            .collect(Collectors.toList());
    }

    public List<PluginResponse> getInstalledPlugins(String email) {
        User user = findUser(email);
        return userPluginRepository.findByUserId(user.getId()).stream()
            .map(up -> toInstalledResponse(up, user.getId()))
            .collect(Collectors.toList());
    }

    @Transactional
    public PluginResponse installPlugin(String email, String pluginId) {
        User user = findUser(email);
        Plugin plugin = pluginRepository.findByPluginId(pluginId)
            .orElseThrow(() -> new RuntimeException("Plugin not found: " + pluginId));

        Optional<UserPlugin> existing = userPluginRepository.findByUserIdAndPluginPluginId(user.getId(), pluginId);
        if (existing.isPresent()) {
            return toInstalledResponse(existing.get(), user.getId());
        }

        UserPlugin userPlugin = new UserPlugin();
        userPlugin.setUser(user);
        userPlugin.setPlugin(plugin);
        userPlugin.setStatus("installed");
        userPluginRepository.save(userPlugin);

        plugin.setDownloadCount(plugin.getDownloadCount() + 1);
        pluginRepository.save(plugin);

        return toInstalledResponse(userPlugin, user.getId());
    }

    @Transactional
    public void uninstallPlugin(String email, String pluginId) {
        User user = findUser(email);
        userPluginRepository.deleteByUserIdAndPluginPluginId(user.getId(), pluginId);
    }

    @Transactional
    public void activatePlugin(String email, String pluginId) {
        User user = findUser(email);
        UserPlugin up = userPluginRepository.findByUserIdAndPluginPluginId(user.getId(), pluginId)
            .orElseThrow(() -> new RuntimeException("Plugin not installed"));
        up.setStatus("active");
        userPluginRepository.save(up);
    }

    @Transactional
    public void deactivatePlugin(String email, String pluginId) {
        User user = findUser(email);
        UserPlugin up = userPluginRepository.findByUserIdAndPluginPluginId(user.getId(), pluginId)
            .orElseThrow(() -> new RuntimeException("Plugin not installed"));
        up.setStatus("disabled");
        userPluginRepository.save(up);
    }

    @Transactional
    public void updateSettings(String email, String pluginId, Map<String, Object> settings) {
        User user = findUser(email);
        UserPlugin up = userPluginRepository.findByUserIdAndPluginPluginId(user.getId(), pluginId)
            .orElseThrow(() -> new RuntimeException("Plugin not installed"));
        try {
            up.setSettingsJson(objectMapper.writeValueAsString(settings));
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Invalid settings JSON", e);
        }
        userPluginRepository.save(up);
    }

    @Transactional
    public PluginExecuteResponse executePlugin(String email, String pluginId, String action, Object payload) {
        User user = findUser(email);
        UserPlugin up = userPluginRepository.findByUserIdAndPluginPluginId(user.getId(), pluginId)
            .orElseThrow(() -> new RuntimeException("Plugin not installed"));

        if (!"active".equals(up.getStatus())) {
            return PluginExecuteResponse.error("Plugin is not active");
        }

        Plugin plugin = up.getPlugin();
        long startTime = System.currentTimeMillis();

        String platform = getPlatformForPlugin(plugin);
        PlatformAdapter adapter = adapters.get(platform);
        if (adapter == null) {
            return PluginExecuteResponse.error("No adapter found for platform: " + platform);
        }

        PluginExecuteResponse result;
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> options = payload instanceof Map ? (Map<String, Object>) payload : Map.of();
            result = adapter.submit(user.getId(), null, options);
        } catch (Exception e) {
            result = PluginExecuteResponse.error(e.getMessage());
        }

        long duration = System.currentTimeMillis() - startTime;
        logExecution(user, plugin, action, result.isSuccess() ? "success" : "failed",
            result.getError(), duration);

        up.setLastUsedAt(LocalDateTime.now());
        userPluginRepository.save(up);

        return result;
    }

    public List<Map<String, Object>> getExecutionLogs(String email, String pluginId) {
        User user = findUser(email);
        return executionLogRepository
            .findByUserIdAndPluginPluginIdOrderByExecutedAtDesc(user.getId(), pluginId)
            .stream()
            .map(log -> {
                Map<String, Object> map = new LinkedHashMap<>();
                map.put("id", log.getId());
                map.put("action", log.getAction());
                map.put("status", log.getStatus());
                map.put("errorMessage", log.getErrorMessage());
                map.put("durationMs", log.getDurationMs());
                map.put("executedAt", log.getExecutedAt() != null ? log.getExecutedAt().toString() : null);
                return map;
            })
            .collect(Collectors.toList());
    }

    private String getPlatformForPlugin(Plugin plugin) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> manifest = objectMapper.readValue(plugin.getManifestJson(), Map.class);
            @SuppressWarnings("unchecked")
            List<String> platforms = (List<String>) manifest.get("platforms");
            return platforms != null && !platforms.isEmpty() ? platforms.get(0) : plugin.getPluginId();
        } catch (Exception e) {
            return plugin.getPluginId();
        }
    }

    private void logExecution(User user, Plugin plugin, String action, String status,
                             String errorMessage, long durationMs) {
        PluginExecutionLog log = new PluginExecutionLog();
        log.setUser(user);
        log.setPlugin(plugin);
        log.setAction(action);
        log.setStatus(status);
        log.setErrorMessage(errorMessage);
        log.setDurationMs(durationMs);
        executionLogRepository.save(log);
    }

    private PluginResponse toMarketplaceResponse(Plugin plugin) {
        PluginResponse res = new PluginResponse();
        res.setId(plugin.getPluginId());
        res.setName(plugin.getName());
        res.setVersion(plugin.getVersion());
        res.setDescription(plugin.getDescription());
        res.setAuthor(plugin.getAuthor());
        res.setIcon(plugin.getIconUrl());
        res.setExecutionMode(plugin.getExecutionMode());
        res.setVerified(plugin.getVerified());
        res.setDownloadCount(plugin.getDownloadCount());
        return res;
    }

    private PluginResponse toInstalledResponse(UserPlugin up, Long userId) {
        Plugin plugin = up.getPlugin();
        PluginResponse res = toMarketplaceResponse(plugin);
        res.setStatus(up.getStatus());
        res.setInstalledAt(up.getInstalledAt() != null ? up.getInstalledAt().toString() : null);
        res.setLastUsedAt(up.getLastUsedAt() != null ? up.getLastUsedAt().toString() : null);
        res.setOauthConnected(checkOAuthConnected(userId, plugin));
        try {
            res.setSettings(objectMapper.readValue(up.getSettingsJson(), Map.class));
        } catch (Exception e) {
            res.setSettings(Map.of());
        }
        return res;
    }

    private boolean checkOAuthConnected(Long userId, Plugin plugin) {
        String platform = getPlatformForPlugin(plugin);
        PlatformAdapter adapter = adapters.get(platform);
        if (adapter == null) return false;
        return adapter.isConnected(userId);
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }
}
