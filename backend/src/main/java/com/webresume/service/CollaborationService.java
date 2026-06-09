package com.webresume.service;

import com.webresume.dto.CollaboratorRequest;
import com.webresume.dto.CollaboratorResponse;
import com.webresume.entity.*;
import com.webresume.repository.ResumeCollaboratorRepository;
import com.webresume.repository.ResumeRepository;
import com.webresume.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CollaborationService {

    private final ResumeCollaboratorRepository collaboratorRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final ResumePermissionService permissionService;

    public CollaborationService(ResumeCollaboratorRepository collaboratorRepository,
                               ResumeRepository resumeRepository,
                               UserRepository userRepository,
                               ResumePermissionService permissionService) {
        this.collaboratorRepository = collaboratorRepository;
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.permissionService = permissionService;
    }

    @Transactional
    public CollaboratorResponse invite(Long resumeId, CollaboratorRequest request, String ownerEmail) {
        if (!permissionService.isOwner(resumeId, ownerEmail)) {
            throw new AccessDeniedException("Only the owner can invite collaborators");
        }

        User invitee = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("User not found: " + request.getEmail()));

        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new RuntimeException("Resume not found"));

        if (resume.getUser().getId().equals(invitee.getId())) {
            throw new RuntimeException("Cannot invite the owner as a collaborator");
        }

        collaboratorRepository.findByResumeIdAndUserId(resumeId, invitee.getId())
            .ifPresent(existing -> {
                throw new RuntimeException("User is already a collaborator");
            });

        ResumeCollaborator collaborator = new ResumeCollaborator();
        collaborator.setResume(resume);
        collaborator.setUser(invitee);
        collaborator.setRole(request.getRole());
        collaborator.setStatus(InvitationStatus.PENDING);
        collaborator = collaboratorRepository.save(collaborator);

        return toResponse(collaborator);
    }

    @Transactional(readOnly = true)
    public List<CollaboratorResponse> listCollaborators(Long resumeId, String email) {
        if (!permissionService.canView(resumeId, email)) {
            throw new AccessDeniedException("Access denied");
        }
        return collaboratorRepository.findByResumeId(resumeId)
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public void removeCollaborator(Long resumeId, Long userId, String ownerEmail) {
        if (!permissionService.isOwner(resumeId, ownerEmail)) {
            throw new AccessDeniedException("Only the owner can remove collaborators");
        }
        ResumeCollaborator collaborator = collaboratorRepository.findByResumeIdAndUserId(resumeId, userId)
            .orElseThrow(() -> new RuntimeException("Collaborator not found"));
        collaboratorRepository.delete(collaborator);
    }

    @Transactional
    public CollaboratorResponse updateRole(Long resumeId, Long userId, CollaboratorRole newRole, String ownerEmail) {
        if (!permissionService.isOwner(resumeId, ownerEmail)) {
            throw new AccessDeniedException("Only the owner can update roles");
        }
        ResumeCollaborator collaborator = collaboratorRepository.findByResumeIdAndUserId(resumeId, userId)
            .orElseThrow(() -> new RuntimeException("Collaborator not found"));
        collaborator.setRole(newRole);
        collaborator = collaboratorRepository.save(collaborator);
        return toResponse(collaborator);
    }

    @Transactional
    public CollaboratorResponse acceptInvitation(Long collaboratorId, String email) {
        ResumeCollaborator collaborator = collaboratorRepository.findById(collaboratorId)
            .orElseThrow(() -> new RuntimeException("Invitation not found"));

        if (!collaborator.getUser().getEmail().equals(email)) {
            throw new AccessDeniedException("This invitation is not for you");
        }
        if (collaborator.getStatus() != InvitationStatus.PENDING) {
            throw new RuntimeException("Invitation has already been " + collaborator.getStatus().name().toLowerCase());
        }

        collaborator.setStatus(InvitationStatus.ACCEPTED);
        collaborator.setAcceptedAt(LocalDateTime.now());
        collaborator = collaboratorRepository.save(collaborator);
        return toResponse(collaborator);
    }

    @Transactional
    public CollaboratorResponse declineInvitation(Long collaboratorId, String email) {
        ResumeCollaborator collaborator = collaboratorRepository.findById(collaboratorId)
            .orElseThrow(() -> new RuntimeException("Invitation not found"));

        if (!collaborator.getUser().getEmail().equals(email)) {
            throw new AccessDeniedException("This invitation is not for you");
        }
        if (collaborator.getStatus() != InvitationStatus.PENDING) {
            throw new RuntimeException("Invitation has already been " + collaborator.getStatus().name().toLowerCase());
        }

        collaborator.setStatus(InvitationStatus.DECLINED);
        collaborator = collaboratorRepository.save(collaborator);
        return toResponse(collaborator);
    }

    @Transactional(readOnly = true)
    public List<CollaboratorResponse> listPendingInvitations(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return collaboratorRepository.findByUserIdAndStatus(user.getId(), InvitationStatus.PENDING)
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    private CollaboratorResponse toResponse(ResumeCollaborator collaborator) {
        User user = collaborator.getUser();
        return new CollaboratorResponse(
            collaborator.getId(),
            user.getId(),
            user.getEmail(),
            user.getName(),
            collaborator.getRole(),
            collaborator.getStatus(),
            collaborator.getInvitedAt() != null ? collaborator.getInvitedAt().toString() : null,
            collaborator.getAcceptedAt() != null ? collaborator.getAcceptedAt().toString() : null
        );
    }
}
