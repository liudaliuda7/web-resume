package com.webresume.repository;

import com.webresume.entity.TranslationGlossary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TranslationGlossaryRepository extends JpaRepository<TranslationGlossary, Long> {
    List<TranslationGlossary> findByUserId(Long userId);
    void deleteByIdAndUserId(Long id, Long userId);
}
