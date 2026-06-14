package com.webresume.plugin.service;

import com.webresume.plugin.config.PluginConfig;
import com.webresume.plugin.entity.Plugin;
import com.webresume.plugin.entity.PluginCredential;
import com.webresume.plugin.repository.PluginCredentialRepository;
import com.webresume.plugin.repository.PluginRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class PluginCredentialService {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH = 128;
    private static final int IV_LENGTH = 12;

    private final PluginCredentialRepository credentialRepository;
    private final PluginRepository pluginRepository;
    private final SecretKey secretKey;

    public PluginCredentialService(
        PluginCredentialRepository credentialRepository,
        PluginRepository pluginRepository,
        PluginConfig pluginConfig
    ) {
        this.credentialRepository = credentialRepository;
        this.pluginRepository = pluginRepository;
        byte[] keyBytes = pluginConfig.getEncryptionKey().getBytes(StandardCharsets.UTF_8);
        byte[] key32 = new byte[32];
        System.arraycopy(keyBytes, 0, key32, 0, Math.min(keyBytes.length, 32));
        this.secretKey = new SecretKeySpec(key32, "AES");
    }

    @Transactional
    public void storeTokens(Long userId, String pluginId, String provider,
                           String accessToken, String refreshToken,
                           long expiresAt, String scopes) {
        Plugin plugin = pluginRepository.findByPluginId(pluginId)
            .orElseThrow(() -> new RuntimeException("Plugin not found: " + pluginId));

        PluginCredential credential = credentialRepository
            .findByUserIdAndPluginPluginIdAndProvider(userId, pluginId, provider)
            .orElse(new PluginCredential());

        credential.setUser(new com.webresume.entity.User() {{ setId(userId); }});
        credential.setPlugin(plugin);
        credential.setProvider(provider);
        credential.setAccessTokenEncrypted(encrypt(accessToken));
        credential.setRefreshTokenEncrypted(refreshToken != null ? encrypt(refreshToken) : null);
        credential.setTokenType("Bearer");
        credential.setExpiresAt(expiresAt);
        credential.setScopes(scopes);

        credentialRepository.save(credential);
    }

    public String getDecryptedAccessToken(Long userId, String pluginId, String provider) {
        return credentialRepository
            .findByUserIdAndPluginPluginIdAndProvider(userId, pluginId, provider)
            .map(cred -> {
                if (cred.getExpiresAt() != null && cred.getExpiresAt() < System.currentTimeMillis() / 1000) {
                    return null; // token expired
                }
                return decrypt(cred.getAccessTokenEncrypted());
            })
            .orElse(null);
    }

    public boolean hasCredentials(Long userId, String pluginId, String provider) {
        return credentialRepository
            .findByUserIdAndPluginPluginIdAndProvider(userId, pluginId, provider)
            .isPresent();
    }

    @Transactional
    public void deleteCredentials(Long userId, String pluginId, String provider) {
        credentialRepository.findByUserIdAndPluginPluginIdAndProvider(userId, pluginId, provider)
            .ifPresent(credentialRepository::delete);
    }

    private String encrypt(String plaintext) {
        try {
            byte[] iv = new byte[IV_LENGTH];
            new SecureRandom().nextBytes(iv);
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, secretKey, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
            byte[] encrypted = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));
            byte[] combined = new byte[IV_LENGTH + encrypted.length];
            System.arraycopy(iv, 0, combined, 0, IV_LENGTH);
            System.arraycopy(encrypted, 0, combined, IV_LENGTH, encrypted.length);
            return Base64.getEncoder().encodeToString(combined);
        } catch (Exception e) {
            throw new RuntimeException("Encryption failed", e);
        }
    }

    private String decrypt(String ciphertext) {
        try {
            byte[] combined = Base64.getDecoder().decode(ciphertext);
            byte[] iv = new byte[IV_LENGTH];
            System.arraycopy(combined, 0, iv, 0, IV_LENGTH);
            byte[] encrypted = new byte[combined.length - IV_LENGTH];
            System.arraycopy(combined, IV_LENGTH, encrypted, 0, encrypted.length);
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, secretKey, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
            return new String(cipher.doFinal(encrypted), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Decryption failed", e);
        }
    }
}
