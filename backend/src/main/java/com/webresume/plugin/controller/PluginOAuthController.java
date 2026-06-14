package com.webresume.plugin.controller;

import com.webresume.plugin.adapter.PlatformAdapter;
import com.webresume.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/plugins")
public class PluginOAuthController {

    private final Map<String, PlatformAdapter> adapters;
    private final UserRepository userRepository;
    private final ConcurrentHashMap<String, Long> stateToUserId = new ConcurrentHashMap<>();

    public PluginOAuthController(List<PlatformAdapter> platformAdapters, UserRepository userRepository) {
        this.adapters = platformAdapters.stream()
            .collect(Collectors.toMap(PlatformAdapter::getPlatformId, a -> a));
        this.userRepository = userRepository;
    }

    @GetMapping("/{pluginId}/oauth/authorize")
    public ResponseEntity<Map<String, String>> authorize(
        Authentication authentication,
        @PathVariable String pluginId
    ) {
        Long userId = getUserIdFromEmail(authentication.getName());
        String platform = pluginIdToPlatform(pluginId);
        PlatformAdapter adapter = adapters.get(platform);
        if (adapter == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "No adapter for platform"));
        }

        String state = UUID.randomUUID().toString();
        stateToUserId.put(state, userId);

        String authUrl = adapter.getAuthorizationUrl(userId, state);
        if (authUrl == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Platform does not support OAuth"));
        }

        return ResponseEntity.ok(Map.of("authorizationUrl", authUrl));
    }

    @GetMapping("/{pluginId}/oauth/callback")
    public void callback(
        @PathVariable String pluginId,
        @RequestParam String code,
        @RequestParam String state,
        HttpServletResponse response
    ) throws IOException {
        Long userId = stateToUserId.remove(state);
        if (userId == null) {
            response.sendRedirect("http://localhost:3000/plugins?oauth=invalid_state");
            return;
        }

        String platform = pluginIdToPlatform(pluginId);
        PlatformAdapter adapter = adapters.get(platform);
        if (adapter == null) {
            response.sendRedirect("http://localhost:3000/plugins?oauth=error");
            return;
        }

        try {
            adapter.handleOAuthCallback(userId, code, state);
            response.sendRedirect("http://localhost:3000/plugins?oauth=success&plugin=" + pluginId);
        } catch (Exception e) {
            response.sendRedirect("http://localhost:3000/plugins?oauth=error&message=" + e.getMessage());
        }
    }

    @GetMapping("/{pluginId}/oauth/status")
    public ResponseEntity<Map<String, Boolean>> oauthStatus(
        Authentication authentication,
        @PathVariable String pluginId
    ) {
        Long userId = getUserIdFromEmail(authentication.getName());
        String platform = pluginIdToPlatform(pluginId);
        PlatformAdapter adapter = adapters.get(platform);
        boolean connected = adapter != null && adapter.isConnected(userId);
        return ResponseEntity.ok(Map.of("connected", connected));
    }

    @DeleteMapping("/{pluginId}/oauth")
    public ResponseEntity<Void> disconnect(Authentication authentication, @PathVariable String pluginId) {
        Long userId = getUserIdFromEmail(authentication.getName());
        String platform = pluginIdToPlatform(pluginId);
        PlatformAdapter adapter = adapters.get(platform);
        if (adapter != null) {
            adapter.disconnect(userId);
        }
        return ResponseEntity.noContent().build();
    }

    private String pluginIdToPlatform(String pluginId) {
        return switch (pluginId) {
            case "linkedin-submitter" -> "linkedin";
            case "boss-zhipin-submitter" -> "boss-zhipin";
            default -> pluginId;
        };
    }

    private Long getUserIdFromEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"))
            .getId();
    }
}
