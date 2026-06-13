package com.webresume.dto;

public class AuthResponse {
    private String token;
    private String email;
    private String name;
    private boolean encryptionEnabled;
    private String encryptionSalt;

    public AuthResponse(String token, String email, String name) {
        this.token = token;
        this.email = email;
        this.name = name;
    }

    public AuthResponse(String token, String email, String name, boolean encryptionEnabled, String encryptionSalt) {
        this.token = token;
        this.email = email;
        this.name = name;
        this.encryptionEnabled = encryptionEnabled;
        this.encryptionSalt = encryptionSalt;
    }

    public String getToken() { return token; }
    public String getEmail() { return email; }
    public String getName() { return name; }
    public boolean isEncryptionEnabled() { return encryptionEnabled; }
    public String getEncryptionSalt() { return encryptionSalt; }
}
