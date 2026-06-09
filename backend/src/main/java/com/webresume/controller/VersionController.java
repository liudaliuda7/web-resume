package com.webresume.controller;

import com.webresume.dto.VersionDetailResponse;
import com.webresume.dto.VersionDiffResponse;
import com.webresume.dto.VersionResponse;
import com.webresume.service.VersionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resumes/{resumeId}/versions")
public class VersionController {

    private final VersionService versionService;

    public VersionController(VersionService versionService) {
        this.versionService = versionService;
    }

    @GetMapping
    public ResponseEntity<List<VersionResponse>> listVersions(
            @PathVariable Long resumeId,
            Authentication auth) {
        List<VersionResponse> versions = versionService.listVersions(resumeId, auth.getName());
        return ResponseEntity.ok(versions);
    }

    @GetMapping("/{versionNumber}")
    public ResponseEntity<VersionDetailResponse> getVersion(
            @PathVariable Long resumeId,
            @PathVariable Integer versionNumber,
            Authentication auth) {
        VersionDetailResponse version = versionService.getVersion(resumeId, versionNumber, auth.getName());
        return ResponseEntity.ok(version);
    }

    @PostMapping
    public ResponseEntity<VersionResponse> createVersion(
            @PathVariable Long resumeId,
            @RequestBody(required = false) Map<String, String> body,
            Authentication auth) {
        String message = body != null ? body.get("message") : null;
        VersionResponse version = versionService.createVersion(resumeId, auth.getName(), message);
        return ResponseEntity.ok(version);
    }

    @GetMapping("/diff")
    public ResponseEntity<VersionDiffResponse> diffVersions(
            @PathVariable Long resumeId,
            @RequestParam Integer from,
            @RequestParam Integer to,
            Authentication auth) {
        VersionDiffResponse diff = versionService.diffVersions(resumeId, from, to, auth.getName());
        return ResponseEntity.ok(diff);
    }

    @PostMapping("/{versionNumber}/rollback")
    public ResponseEntity<VersionResponse> rollback(
            @PathVariable Long resumeId,
            @PathVariable Integer versionNumber,
            Authentication auth) {
        VersionResponse version = versionService.rollback(resumeId, versionNumber, auth.getName());
        return ResponseEntity.ok(version);
    }
}
