package com.webresume.service;

import com.webresume.entity.*;
import com.webresume.repository.ResumeCollaboratorRepository;
import com.webresume.repository.ResumeRepository;
import com.webresume.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
public class ResumePermissionService {

    private final ResumeRepository resumeRepository;
    private final ResumeCollaboratorRepository collaboratorRepository;
    private final UserRepository userRepository;

    public ResumePermissionService(ResumeRepository resumeRepository,
                                   ResumeCollaboratorRepository collaboratorRepository,
                                   UserRepository userRepository) {
        this.resumeRepository = resumeRepository;
        this.collaboratorRepository = collaboratorRepository;
        this.userRepository = userRepository;
    }

    public boolean isOwner(Long resumeId, String email) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return false;
        return resumeRepository.findByIdAndUserId(resumeId, user.getId()).isPresent();
    }

    public boolean canView(Long resumeId, String email) {
        if (isOwner(resumeId, email)) return true;
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return false;
        return collaboratorRepository.existsByResumeIdAndUserIdAndStatus(
            resumeId, user.getId(), InvitationStatus.ACCEPTED);
    }

    public boolean canEdit(Long resumeId, String email) {
        if (isOwner(resumeId, email)) return true;
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return false;
        return collaboratorRepository.existsByResumeIdAndUserIdAndStatusAndRole(
            resumeId, user.getId(), InvitationStatus.ACCEPTED, CollaboratorRole.EDITOR);
    }

    public Resume getResumeWithViewPermission(Long resumeId, String email) {
        if (!canView(resumeId, email)) {
            throw new AccessDeniedException("You do not have permission to view this resume");
        }
        return resumeRepository.findById(resumeId)
            .orElseThrow(() -> new RuntimeException("Resume not found"));
    }

    public Resume getResumeWithEditPermission(Long resumeId, String email) {
        if (!canEdit(resumeId, email)) {
            throw new AccessDeniedException("You do not have permission to edit this resume");
        }
        return resumeRepository.findById(resumeId)
            .orElseThrow(() -> new RuntimeException("Resume not found"));
    }

    public String getUserRole(Long resumeId, String email) {
        if (isOwner(resumeId, email)) return "OWNER";
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return null;
        return collaboratorRepository.findByResumeIdAndUserId(resumeId, user.getId())
            .filter(c -> c.getStatus() == InvitationStatus.ACCEPTED)
            .map(c -> c.getRole().name())
            .orElse(null);
    }
}
