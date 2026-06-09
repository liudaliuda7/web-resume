package com.webresume.controller;

import com.webresume.dto.CollaboratorRequest;
import com.webresume.dto.CollaboratorResponse;
import com.webresume.entity.CollaboratorRole;
import com.webresume.service.CollaborationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CollaborationController {

    private final CollaborationService collaborationService;

    public CollaborationController(CollaborationService collaborationService) {
        this.collaborationService = collaborationService;
    }

    @PostMapping("/resumes/{id}/collaborators")
    public ResponseEntity<CollaboratorResponse> invite(
            @PathVariable Long id,
            @Valid @RequestBody CollaboratorRequest request,
            Authentication auth) {
        CollaboratorResponse response = collaborationService.invite(id, request, auth.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/resumes/{id}/collaborators")
    public ResponseEntity<List<CollaboratorResponse>> listCollaborators(
            @PathVariable Long id,
            Authentication auth) {
        List<CollaboratorResponse> collaborators = collaborationService.listCollaborators(id, auth.getName());
        return ResponseEntity.ok(collaborators);
    }

    @DeleteMapping("/resumes/{id}/collaborators/{userId}")
    public ResponseEntity<Void> removeCollaborator(
            @PathVariable Long id,
            @PathVariable Long userId,
            Authentication auth) {
        collaborationService.removeCollaborator(id, userId, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/resumes/{id}/collaborators/{userId}")
    public ResponseEntity<CollaboratorResponse> updateRole(
            @PathVariable Long id,
            @PathVariable Long userId,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        CollaboratorRole role = CollaboratorRole.valueOf(body.get("role"));
        CollaboratorResponse response = collaborationService.updateRole(id, userId, role, auth.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/invitations/{id}/accept")
    public ResponseEntity<CollaboratorResponse> acceptInvitation(
            @PathVariable Long id,
            Authentication auth) {
        CollaboratorResponse response = collaborationService.acceptInvitation(id, auth.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/invitations/{id}/decline")
    public ResponseEntity<CollaboratorResponse> declineInvitation(
            @PathVariable Long id,
            Authentication auth) {
        CollaboratorResponse response = collaborationService.declineInvitation(id, auth.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/invitations")
    public ResponseEntity<List<CollaboratorResponse>> listPendingInvitations(Authentication auth) {
        List<CollaboratorResponse> invitations = collaborationService.listPendingInvitations(auth.getName());
        return ResponseEntity.ok(invitations);
    }
}
