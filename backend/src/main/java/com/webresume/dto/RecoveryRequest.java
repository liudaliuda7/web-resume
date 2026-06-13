package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RecoveryRequest {
    @NotBlank
    private String email;

    @NotBlank
    private String recoveryKey;

    @NotBlank
    @Size(min = 6)
    private String newPassword;

    @NotBlank
    private String newSalt;

    @NotBlank
    private String newRecoveryKeyEncryptedMaster;

    @NotBlank
    private String newRecoveryKeyHash;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRecoveryKey() { return recoveryKey; }
    public void setRecoveryKey(String recoveryKey) { this.recoveryKey = recoveryKey; }
    public String getNewPassword() { return newPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    public String getNewSalt() { return newSalt; }
    public void setNewSalt(String newSalt) { this.newSalt = newSalt; }
    public String getNewRecoveryKeyEncryptedMaster() { return newRecoveryKeyEncryptedMaster; }
    public void setNewRecoveryKeyEncryptedMaster(String newRecoveryKeyEncryptedMaster) { this.newRecoveryKeyEncryptedMaster = newRecoveryKeyEncryptedMaster; }
    public String getNewRecoveryKeyHash() { return newRecoveryKeyHash; }
    public void setNewRecoveryKeyHash(String newRecoveryKeyHash) { this.newRecoveryKeyHash = newRecoveryKeyHash; }
}
