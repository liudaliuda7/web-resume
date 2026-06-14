package com.webresume.plugin.dto;

import jakarta.validation.constraints.NotBlank;

public class PluginExecuteRequest {
    @NotBlank
    private String action;

    private Object payload;

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public Object getPayload() { return payload; }
    public void setPayload(Object payload) { this.payload = payload; }
}
