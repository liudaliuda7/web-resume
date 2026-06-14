package com.webresume.plugin.controller;

import com.webresume.plugin.dto.PluginExecuteRequest;
import com.webresume.plugin.dto.PluginExecuteResponse;
import com.webresume.plugin.dto.PluginInstallRequest;
import com.webresume.plugin.dto.PluginResponse;
import com.webresume.plugin.service.PluginService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/plugins")
public class PluginController {

    private final PluginService pluginService;

    public PluginController(PluginService pluginService) {
        this.pluginService = pluginService;
    }

    @GetMapping("/marketplace")
    public ResponseEntity<List<PluginResponse>> getMarketplace() {
        return ResponseEntity.ok(pluginService.getMarketplace());
    }

    @GetMapping("/installed")
    public ResponseEntity<List<PluginResponse>> getInstalled(Authentication authentication) {
        return ResponseEntity.ok(pluginService.getInstalledPlugins(authentication.getName()));
    }

    @PostMapping("/install")
    public ResponseEntity<PluginResponse> install(
        Authentication authentication,
        @Valid @RequestBody PluginInstallRequest request
    ) {
        return ResponseEntity.ok(pluginService.installPlugin(authentication.getName(), request.getPluginId()));
    }

    @DeleteMapping("/{pluginId}")
    public ResponseEntity<Void> uninstall(Authentication authentication, @PathVariable String pluginId) {
        pluginService.uninstallPlugin(authentication.getName(), pluginId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{pluginId}/activate")
    public ResponseEntity<Void> activate(Authentication authentication, @PathVariable String pluginId) {
        pluginService.activatePlugin(authentication.getName(), pluginId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{pluginId}/deactivate")
    public ResponseEntity<Void> deactivate(Authentication authentication, @PathVariable String pluginId) {
        pluginService.deactivatePlugin(authentication.getName(), pluginId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{pluginId}/settings")
    public ResponseEntity<Void> updateSettings(
        Authentication authentication,
        @PathVariable String pluginId,
        @RequestBody Map<String, Object> body
    ) {
        @SuppressWarnings("unchecked")
        Map<String, Object> settings = (Map<String, Object>) body.get("settings");
        pluginService.updateSettings(authentication.getName(), pluginId, settings);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{pluginId}/execute")
    public ResponseEntity<PluginExecuteResponse> execute(
        Authentication authentication,
        @PathVariable String pluginId,
        @Valid @RequestBody PluginExecuteRequest request
    ) {
        PluginExecuteResponse response = pluginService.executePlugin(
            authentication.getName(), pluginId, request.getAction(), request.getPayload());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{pluginId}/logs")
    public ResponseEntity<?> getLogs(Authentication authentication, @PathVariable String pluginId) {
        return ResponseEntity.ok(pluginService.getExecutionLogs(authentication.getName(), pluginId));
    }
}
