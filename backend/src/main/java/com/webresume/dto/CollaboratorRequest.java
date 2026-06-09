package com.webresume.dto;

import com.webresume.entity.CollaboratorRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CollaboratorRequest {
    @NotBlank
    @Email
    private String email;

    @NotNull
    private CollaboratorRole role;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public CollaboratorRole getRole() { return role; }
    public void setRole(CollaboratorRole role) { this.role = role; }
}
