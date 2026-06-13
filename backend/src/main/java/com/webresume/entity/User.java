package com.webresume.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String name;

    @Column(name = "encryption_enabled")
    private Boolean encryptionEnabled = false;

    @Column(name = "encryption_salt")
    private String encryptionSalt;

    @Lob
    @Column(name = "recovery_key_encrypted_master", columnDefinition = "CLOB")
    private String recoveryKeyEncryptedMaster;

    @Column(name = "recovery_key_hash")
    private String recoveryKeyHash;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Resume> resumes = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Boolean getEncryptionEnabled() { return encryptionEnabled; }
    public void setEncryptionEnabled(Boolean encryptionEnabled) { this.encryptionEnabled = encryptionEnabled; }
    public String getEncryptionSalt() { return encryptionSalt; }
    public void setEncryptionSalt(String encryptionSalt) { this.encryptionSalt = encryptionSalt; }
    public String getRecoveryKeyEncryptedMaster() { return recoveryKeyEncryptedMaster; }
    public void setRecoveryKeyEncryptedMaster(String recoveryKeyEncryptedMaster) { this.recoveryKeyEncryptedMaster = recoveryKeyEncryptedMaster; }
    public String getRecoveryKeyHash() { return recoveryKeyHash; }
    public void setRecoveryKeyHash(String recoveryKeyHash) { this.recoveryKeyHash = recoveryKeyHash; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<Resume> getResumes() { return resumes; }
}
