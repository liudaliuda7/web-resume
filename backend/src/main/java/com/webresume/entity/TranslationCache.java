package com.webresume.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "translation_cache", indexes = {
    @Index(name = "idx_translation_cache_lookup", columnList = "sourceHash,sourceLocale,targetLocale")
})
public class TranslationCache {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "source_hash", nullable = false, length = 64)
    private String sourceHash;

    @Column(name = "source_locale", nullable = false, length = 10)
    private String sourceLocale;

    @Column(name = "target_locale", nullable = false, length = 10)
    private String targetLocale;

    @Lob
    @Column(name = "translated_text", nullable = false)
    private String translatedText;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public TranslationCache() {}

    public TranslationCache(String sourceHash, String sourceLocale, String targetLocale, String translatedText) {
        this.sourceHash = sourceHash;
        this.sourceLocale = sourceLocale;
        this.targetLocale = targetLocale;
        this.translatedText = translatedText;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSourceHash() { return sourceHash; }
    public void setSourceHash(String sourceHash) { this.sourceHash = sourceHash; }
    public String getSourceLocale() { return sourceLocale; }
    public void setSourceLocale(String sourceLocale) { this.sourceLocale = sourceLocale; }
    public String getTargetLocale() { return targetLocale; }
    public void setTargetLocale(String targetLocale) { this.targetLocale = targetLocale; }
    public String getTranslatedText() { return translatedText; }
    public void setTranslatedText(String translatedText) { this.translatedText = translatedText; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
