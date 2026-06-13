package com.webresume.dto;

public class ResumeListResponse {
    private Long id;
    private String title;
    private String createdAt;
    private String updatedAt;

    public ResumeListResponse(Long id, String title, String createdAt, String updatedAt) {
        this.id = id;
        this.title = title;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getCreatedAt() { return createdAt; }
    public String getUpdatedAt() { return updatedAt; }
}
