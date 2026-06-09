package com.webresume.dto;

public class VersionDetailResponse extends VersionResponse {
    private String data;

    public VersionDetailResponse() {}

    public VersionDetailResponse(Long id, Integer versionNumber, String savedByName,
                                 String savedByEmail, String message, String createdAt, String data) {
        super(id, versionNumber, savedByName, savedByEmail, message, createdAt);
        this.data = data;
    }

    public String getData() { return data; }
    public void setData(String data) { this.data = data; }
}
