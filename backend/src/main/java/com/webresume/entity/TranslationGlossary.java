package com.webresume.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "translation_glossaries")
public class TranslationGlossary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String term;

    @Column(nullable = false, length = 10)
    private String locale;

    @Column(nullable = false)
    private String translation;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public TranslationGlossary() {}

    public TranslationGlossary(User user, String term, String locale, String translation) {
        this.user = user;
        this.term = term;
        this.locale = locale;
        this.translation = translation;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getTerm() { return term; }
    public void setTerm(String term) { this.term = term; }
    public String getLocale() { return locale; }
    public void setLocale(String locale) { this.locale = locale; }
    public String getTranslation() { return translation; }
    public void setTranslation(String translation) { this.translation = translation; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
