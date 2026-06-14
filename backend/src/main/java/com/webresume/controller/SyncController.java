package com.webresume.controller;

import com.webresume.dto.SyncRequest;
import com.webresume.dto.SyncResponse;
import com.webresume.service.SyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resumes/{id}/sync")
public class SyncController {

    private final SyncService syncService;

    public SyncController(SyncService syncService) {
        this.syncService = syncService;
    }

    @PostMapping
    public ResponseEntity<SyncResponse> sync(
            @PathVariable Long id,
            @RequestBody SyncRequest request,
            Authentication authentication) {
        String userEmail = authentication.getName();
        SyncResponse response = syncService.processSync(id, request, userEmail);
        return ResponseEntity.ok(response);
    }
}
