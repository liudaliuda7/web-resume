package com.webresume.plugin.dto;

public class PluginExecuteResponse {
    private boolean success;
    private String message;
    private String platformJobId;
    private String error;
    private Long retryAfterMs;

    public static PluginExecuteResponse success(String message) {
        PluginExecuteResponse res = new PluginExecuteResponse();
        res.success = true;
        res.message = message;
        return res;
    }

    public static PluginExecuteResponse success(String message, String platformJobId) {
        PluginExecuteResponse res = success(message);
        res.platformJobId = platformJobId;
        return res;
    }

    public static PluginExecuteResponse error(String error) {
        PluginExecuteResponse res = new PluginExecuteResponse();
        res.success = false;
        res.error = error;
        return res;
    }

    public static PluginExecuteResponse rateLimited(Long retryAfterMs) {
        PluginExecuteResponse res = new PluginExecuteResponse();
        res.success = false;
        res.error = "Rate limited";
        res.retryAfterMs = retryAfterMs;
        return res;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getPlatformJobId() { return platformJobId; }
    public void setPlatformJobId(String platformJobId) { this.platformJobId = platformJobId; }
    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
    public Long getRetryAfterMs() { return retryAfterMs; }
    public void setRetryAfterMs(Long retryAfterMs) { this.retryAfterMs = retryAfterMs; }
}
