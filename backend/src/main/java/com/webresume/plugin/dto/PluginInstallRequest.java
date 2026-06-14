package com.webresume.plugin.dto;

import jakarta.validation.constraints.NotBlank;

public class PluginInstallRequest {
    @NotBlank
    private String pluginId;

    public String getPluginId() { return pluginId; }
    public void setPluginId(String pluginId) { this.pluginId = pluginId; }
}
