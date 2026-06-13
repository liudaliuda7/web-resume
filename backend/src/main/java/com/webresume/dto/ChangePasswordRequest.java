package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ChangePasswordRequest {
    @NotBlank
    private String currentPassword;

    @NotBlank
    @Size(min = 6)
    private String newPassword;

    private String newSalt;
    private String recoveryKeyEncryptedMaster;
    private String recoveryKeyHash;

    public String getCurrentPassword() { return currentPassword; }
    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public String getNewPassword() { return newPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    public String getNewSalt() { return newSalt; }
    public void setNewSalt(String newSalt) { this.newSalt = newSalt; }
    public String getRecoveryKeyEncryptedMaster() { return recoveryKeyEncryptedMaster; }
    public void setRecoveryKeyEncryptedMaster(String recoveryKeyEncryptedMaster) { this.recoveryKeyEncryptedMaster = recoveryKeyEncryptedMaster; }
    public String getRecoveryKeyHash() { return recoveryKeyHash; }
    public void setRecoveryKeyHash(String recoveryKeyHash) { this.recoveryKeyHash = recoveryKeyHash; }
}
