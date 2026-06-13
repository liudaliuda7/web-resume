package com.webresume.dto;

public class VersionDetailResponse extends VersionResponse {
    private byte[] data;

    public VersionDetailResponse() {}

    public VersionDetailResponse(Long id, Integer versionNumber, String savedByName,
                                 String savedByEmail, String message, String createdAt, byte[] data) {
        super(id, versionNumber, savedByName, savedByEmail, message, createdAt);
        this.data = data;
    }

    public byte[] getData() { return data; }
    public void setData(byte[] data) { this.data = data; }
}
