package com.webresume.controller;

import com.webresume.dto.GlossaryRequest;
import com.webresume.dto.GlossaryResponse;
import com.webresume.dto.TranslateBlockRequest;
import com.webresume.dto.TranslateResumeRequest;
import com.webresume.entity.TranslationGlossary;
import com.webresume.entity.User;
import com.webresume.repository.TranslationGlossaryRepository;
import com.webresume.repository.UserRepository;
import com.webresume.service.TranslationService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class TranslationController {

    private final TranslationService translationService;
    private final TranslationGlossaryRepository glossaryRepository;
    private final UserRepository userRepository;
    private final ExecutorService executor = Executors.newCachedThreadPool();

    public TranslationController(TranslationService translationService,
                                 TranslationGlossaryRepository glossaryRepository,
                                 UserRepository userRepository) {
        this.translationService = translationService;
        this.glossaryRepository = glossaryRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/translate/block")
    public ResponseEntity<Map<String, String>> translateBlock(
            @Valid @RequestBody TranslateBlockRequest request,
            Authentication authentication) {
        String translated = translationService.translateText(
                request.getContent(),
                request.getSourceLocale(),
                request.getTargetLocale(),
                request.getGlossaryTerms(),
                request.getApiKey(),
                request.getBaseUrl(),
                request.getModel()
        );
        return ResponseEntity.ok(Map.of("translated", translated));
    }

    @PostMapping(value = "/translate/resume", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter translateResume(
            @Valid @RequestBody TranslateResumeRequest request,
            Authentication authentication) {
        SseEmitter emitter = new SseEmitter(300_000L);

        executor.submit(() -> {
            try {
                emitter.send(SseEmitter.event().name("progress").data("{\"status\":\"started\"}"));

                String result = translationService.translateResumeBlocks(
                        request.getResumeData(),
                        request.getSourceLocale(),
                        request.getTargetLocale(),
                        request.getGlossaryTerms(),
                        request.getApiKey(),
                        request.getBaseUrl(),
                        request.getModel()
                );

                emitter.send(SseEmitter.event().name("result").data(result));
                emitter.send(SseEmitter.event().name("progress").data("{\"status\":\"completed\"}"));
                emitter.complete();
            } catch (Exception e) {
                try {
                    emitter.send(SseEmitter.event().name("error").data("{\"message\":\"" + e.getMessage() + "\"}"));
                } catch (Exception ignored) {}
                emitter.completeWithError(e);
            }
        });

        return emitter;
    }

    @GetMapping("/glossary")
    public ResponseEntity<List<GlossaryResponse>> listGlossary(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        List<GlossaryResponse> entries = glossaryRepository.findByUserId(user.getId()).stream()
                .map(g -> new GlossaryResponse(g.getId(), g.getTerm(), g.getLocale(), g.getTranslation()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(entries);
    }

    @PostMapping("/glossary")
    public ResponseEntity<GlossaryResponse> addGlossaryEntry(
            @Valid @RequestBody GlossaryRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        TranslationGlossary entry = new TranslationGlossary(
                user,
                request.getTerm(),
                request.getLocale() != null ? request.getLocale() : "*",
                request.getTranslation() != null ? request.getTranslation() : request.getTerm()
        );
        entry = glossaryRepository.save(entry);
        return ResponseEntity.ok(new GlossaryResponse(entry.getId(), entry.getTerm(), entry.getLocale(), entry.getTranslation()));
    }

    @PutMapping("/glossary/{id}")
    public ResponseEntity<GlossaryResponse> updateGlossaryEntry(
            @PathVariable Long id,
            @Valid @RequestBody GlossaryRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        TranslationGlossary entry = glossaryRepository.findById(id)
                .filter(g -> g.getUser().getId().equals(user.getId()))
                .orElseThrow();
        entry.setTerm(request.getTerm());
        if (request.getLocale() != null) entry.setLocale(request.getLocale());
        if (request.getTranslation() != null) entry.setTranslation(request.getTranslation());
        entry = glossaryRepository.save(entry);
        return ResponseEntity.ok(new GlossaryResponse(entry.getId(), entry.getTerm(), entry.getLocale(), entry.getTranslation()));
    }

    @DeleteMapping("/glossary/{id}")
    @Transactional
    public ResponseEntity<Void> deleteGlossaryEntry(
            @PathVariable Long id,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        glossaryRepository.findById(id)
                .filter(g -> g.getUser().getId().equals(user.getId()))
                .ifPresent(glossaryRepository::delete);
        return ResponseEntity.noContent().build();
    }
}
