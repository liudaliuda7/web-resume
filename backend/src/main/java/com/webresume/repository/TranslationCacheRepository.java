package com.webresume.repository;

import com.webresume.entity.TranslationCache;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TranslationCacheRepository extends JpaRepository<TranslationCache, Long> {
    Optional<TranslationCache> findBySourceHashAndSourceLocaleAndTargetLocale(
            String sourceHash, String sourceLocale, String targetLocale);
}
