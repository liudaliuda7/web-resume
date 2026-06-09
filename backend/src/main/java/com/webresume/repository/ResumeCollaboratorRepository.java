package com.webresume.repository;

import com.webresume.entity.CollaboratorRole;
import com.webresume.entity.InvitationStatus;
import com.webresume.entity.ResumeCollaborator;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeCollaboratorRepository extends JpaRepository<ResumeCollaborator, Long> {
    List<ResumeCollaborator> findByResumeId(Long resumeId);

    List<ResumeCollaborator> findByResumeIdAndStatus(Long resumeId, InvitationStatus status);

    List<ResumeCollaborator> findByUserIdAndStatus(Long userId, InvitationStatus status);

    Optional<ResumeCollaborator> findByResumeIdAndUserId(Long resumeId, Long userId);

    boolean existsByResumeIdAndUserIdAndStatus(Long resumeId, Long userId, InvitationStatus status);

    boolean existsByResumeIdAndUserIdAndStatusAndRole(
        Long resumeId, Long userId, InvitationStatus status, CollaboratorRole role);
}
