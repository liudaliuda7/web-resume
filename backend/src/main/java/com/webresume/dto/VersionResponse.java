package com.webresume.dto;

public class VersionResponse {
    private Long id;
    private Integer versionNumber;
    private String savedByName;
    private String savedByEmail;
    private String message;
    private String createdAt;

    public VersionResponse() {}

    public VersionResponse(Long id, Integer versionNumber, String savedByName,
                          String savedByEmail, String message, String createdAt) {
        this.id = id;
        this.versionNumber = versionNumber;
        this.savedByName = savedByName;
        this.savedByEmail = savedByEmail;
        this.message = message;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getVersionNumber() { return versionNumber; }
    public void setVersionNumber(Integer versionNumber) { this.versionNumber = versionNumber; }
    public String getSavedByName() { return savedByName; }
    public void setSavedByName(String savedByName) { this.savedByName = savedByName; }
    public String getSavedByEmail() { return savedByEmail; }
    public void setSavedByEmail(String savedByEmail) { this.savedByEmail = savedByEmail; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
