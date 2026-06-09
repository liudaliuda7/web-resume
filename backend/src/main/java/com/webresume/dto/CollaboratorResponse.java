package com.webresume.dto;

import com.webresume.entity.CollaboratorRole;
import com.webresume.entity.InvitationStatus;

public class CollaboratorResponse {
    private Long id;
    private Long userId;
    private String email;
    private String name;
    private CollaboratorRole role;
    private InvitationStatus status;
    private String invitedAt;
    private String acceptedAt;

    public CollaboratorResponse() {}

    public CollaboratorResponse(Long id, Long userId, String email, String name,
                                CollaboratorRole role, InvitationStatus status,
                                String invitedAt, String acceptedAt) {
        this.id = id;
        this.userId = userId;
        this.email = email;
        this.name = name;
        this.role = role;
        this.status = status;
        this.invitedAt = invitedAt;
        this.acceptedAt = acceptedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public CollaboratorRole getRole() { return role; }
    public void setRole(CollaboratorRole role) { this.role = role; }
    public InvitationStatus getStatus() { return status; }
    public void setStatus(InvitationStatus status) { this.status = status; }
    public String getInvitedAt() { return invitedAt; }
    public void setInvitedAt(String invitedAt) { this.invitedAt = invitedAt; }
    public String getAcceptedAt() { return acceptedAt; }
    public void setAcceptedAt(String acceptedAt) { this.acceptedAt = acceptedAt; }
}
