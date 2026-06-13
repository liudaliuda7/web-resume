package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ResumeRequest {
    @NotBlank
    private String title;

    @NotNull
    private byte[] data;

    private Long templateId;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public byte[] getData() { return data; }
    public void setData(byte[] data) { this.data = data; }
    public Long getTemplateId() { return templateId; }
    public void setTemplateId(Long templateId) { this.templateId = templateId; }
}
