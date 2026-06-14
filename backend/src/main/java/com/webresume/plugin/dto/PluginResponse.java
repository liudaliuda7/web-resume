package com.webresume.plugin.dto;

import java.util.List;

public class PluginResponse {
    private String id;
    private String name;
    private String version;
    private String description;
    private String author;
    private String icon;
    private String executionMode;
    private List<String> permissions;
    private List<String> platforms;
    private Boolean verified;
    private Integer downloadCount;
    private String status;
    private String installedAt;
    private String lastUsedAt;
    private Boolean oauthConnected;
    private Object settings;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public String getExecutionMode() { return executionMode; }
    public void setExecutionMode(String executionMode) { this.executionMode = executionMode; }
    public List<String> getPermissions() { return permissions; }
    public void setPermissions(List<String> permissions) { this.permissions = permissions; }
    public List<String> getPlatforms() { return platforms; }
    public void setPlatforms(List<String> platforms) { this.platforms = platforms; }
    public Boolean getVerified() { return verified; }
    public void setVerified(Boolean verified) { this.verified = verified; }
    public Integer getDownloadCount() { return downloadCount; }
    public void setDownloadCount(Integer downloadCount) { this.downloadCount = downloadCount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getInstalledAt() { return installedAt; }
    public void setInstalledAt(String installedAt) { this.installedAt = installedAt; }
    public String getLastUsedAt() { return lastUsedAt; }
    public void setLastUsedAt(String lastUsedAt) { this.lastUsedAt = lastUsedAt; }
    public Boolean getOauthConnected() { return oauthConnected; }
    public void setOauthConnected(Boolean oauthConnected) { this.oauthConnected = oauthConnected; }
    public Object getSettings() { return settings; }
    public void setSettings(Object settings) { this.settings = settings; }
}
