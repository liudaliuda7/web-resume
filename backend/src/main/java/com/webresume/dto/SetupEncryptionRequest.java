package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;

public class SetupEncryptionRequest {
    @NotBlank
    private String salt;

    @NotBlank
    private String recoveryKeyEncryptedMaster;

    @NotBlank
    private String recoveryKeyHash;

    public String getSalt() { return salt; }
    public void setSalt(String salt) { this.salt = salt; }
    public String getRecoveryKeyEncryptedMaster() { return recoveryKeyEncryptedMaster; }
    public void setRecoveryKeyEncryptedMaster(String recoveryKeyEncryptedMaster) { this.recoveryKeyEncryptedMaster = recoveryKeyEncryptedMaster; }
    public String getRecoveryKeyHash() { return recoveryKeyHash; }
    public void setRecoveryKeyHash(String recoveryKeyHash) { this.recoveryKeyHash = recoveryKeyHash; }
}
