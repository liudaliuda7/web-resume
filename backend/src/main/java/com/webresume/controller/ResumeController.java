package com.webresume.controller;

import com.webresume.dto.ResumeListResponse;
import com.webresume.dto.ResumeRequest;
import com.webresume.dto.ResumeResponse;
import com.webresume.dto.ResumeBatchUpdateRequest;
import com.webresume.service.ResumeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @GetMapping
    public ResponseEntity<List<ResumeListResponse>> listLite(Authentication authentication) {
        List<ResumeListResponse> resumes = resumeService.listByUserLite(authentication.getName());
        return ResponseEntity.ok(resumes);
    }

    @GetMapping(params = "full=true")
    public ResponseEntity<List<ResumeResponse>> listFull(Authentication authentication) {
        List<ResumeResponse> resumes = resumeService.listByUser(authentication.getName());
        return ResponseEntity.ok(resumes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResumeResponse> getById(@PathVariable Long id, Authentication authentication) {
        ResumeResponse resume = resumeService.getById(id, authentication.getName());
        return ResponseEntity.ok(resume);
    }

    @PostMapping
    public ResponseEntity<ResumeResponse> create(@Valid @RequestBody ResumeRequest request, Authentication authentication) {
        ResumeResponse resume = resumeService.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(resume);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResumeResponse> update(@PathVariable Long id, @Valid @RequestBody ResumeRequest request, Authentication authentication) {
        ResumeResponse resume = resumeService.update(id, request, authentication.getName());
        return ResponseEntity.ok(resume);
    }

    @PutMapping("/batch")
    public ResponseEntity<Void> batchUpdate(@Valid @RequestBody ResumeBatchUpdateRequest request, Authentication authentication) {
        resumeService.batchUpdateData(authentication.getName(), request);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        resumeService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
