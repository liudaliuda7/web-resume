package com.webresume.graph.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "graph")
public class GraphProperties {
    private boolean enabled = true;
    private boolean publicGraphEnabled = false;
    private boolean syncOnSave = true;
    private int kAnonymityThreshold = 5;
    private int maxPathDepth = 5;

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public boolean isPublicGraphEnabled() { return publicGraphEnabled; }
    public void setPublicGraphEnabled(boolean publicGraphEnabled) { this.publicGraphEnabled = publicGraphEnabled; }
    public boolean isSyncOnSave() { return syncOnSave; }
    public void setSyncOnSave(boolean syncOnSave) { this.syncOnSave = syncOnSave; }
    public int getKAnonymityThreshold() { return kAnonymityThreshold; }
    public void setKAnonymityThreshold(int kAnonymityThreshold) { this.kAnonymityThreshold = kAnonymityThreshold; }
    public int getMaxPathDepth() { return maxPathDepth; }
    public void setMaxPathDepth(int maxPathDepth) { this.maxPathDepth = maxPathDepth; }
}
