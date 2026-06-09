package com.webresume.dto;

public class ResumeResponse {
    private Long id;
    private String title;
    private String data;
    private TemplateResponse template;
    private String createdAt;
    private String updatedAt;

    public ResumeResponse() {}

    public ResumeResponse(Long id, String title, String data, TemplateResponse template, String createdAt, String updatedAt) {
        this.id = id;
        this.title = title;
        this.data = data;
        this.template = template;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getData() { return data; }
    public void setData(String data) { this.data = data; }
    public TemplateResponse getTemplate() { return template; }
    public void setTemplate(TemplateResponse template) { this.template = template; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
