package com.webresume.controller;

import com.webresume.dto.*;
import com.webresume.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/test-login")
    public ResponseEntity<AuthResponse> testLogin() {
        AuthResponse response = authService.testLogin();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/encryption-status")
    public ResponseEntity<EncryptionStatusResponse> getEncryptionStatus(Authentication authentication) {
        EncryptionStatusResponse response = authService.getEncryptionStatus(authentication.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/setup-encryption")
    public ResponseEntity<Void> setupEncryption(@Valid @RequestBody SetupEncryptionRequest request,
                                                 Authentication authentication) {
        authService.setupEncryption(authentication.getName(), request);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/change-password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request,
                                                Authentication authentication) {
        authService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/recover")
    public ResponseEntity<AuthResponse> recover(@Valid @RequestBody RecoveryRequest request) {
        AuthResponse response = authService.recover(request);
        return ResponseEntity.ok(response);
    }
}
