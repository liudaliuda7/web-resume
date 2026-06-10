package com.webresume.controller;

import com.webresume.dto.AtsScoreRequest;
import com.webresume.service.AtsAnalysisService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/ats")
public class AtsController {

    private final AtsAnalysisService atsAnalysisService;

    public AtsController(AtsAnalysisService atsAnalysisService) {
        this.atsAnalysisService = atsAnalysisService;
    }

    @PostMapping(value = "/analyze", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter analyze(@RequestBody AtsScoreRequest request) {
        SseEmitter emitter = new SseEmitter(120_000L);
        emitter.onTimeout(emitter::complete);
        atsAnalysisService.analyzeResume(
                request.getResumeData(),
                request.getJobDescription(),
                request.getApiKey(),
                request.getBaseUrl(),
                request.getModel(),
                emitter
        );
        return emitter;
    }
}
