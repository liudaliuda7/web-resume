package com.webresume.dto;

public class EncryptionStatusResponse {
    private boolean enabled;
    private String salt;
    private String recoveryKeyEncryptedMaster;

    public EncryptionStatusResponse(boolean enabled, String salt, String recoveryKeyEncryptedMaster) {
        this.enabled = enabled;
        this.salt = salt;
        this.recoveryKeyEncryptedMaster = recoveryKeyEncryptedMaster;
    }

    public boolean isEnabled() { return enabled; }
    public String getSalt() { return salt; }
    public String getRecoveryKeyEncryptedMaster() { return recoveryKeyEncryptedMaster; }
}
