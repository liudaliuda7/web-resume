package com.webresume.service;

import com.webresume.dto.*;
import com.webresume.entity.User;
import com.webresume.repository.UserRepository;
import com.webresume.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String TEST_EMAIL = "test@example.com";
    private static final String TEST_PASSWORD = "test123456";
    private static final String TEST_NAME = "Test User";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setName(request.getName());
        userRepository.save(user);

        String token = jwtTokenProvider.generateToken(user.getEmail());
        return buildAuthResponse(token, user);
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        String token = jwtTokenProvider.generateToken(user.getEmail());
        return buildAuthResponse(token, user);
    }

    public AuthResponse testLogin() {
        User user = userRepository.findByEmail(TEST_EMAIL)
                .orElseGet(this::createTestUser);

        String token = jwtTokenProvider.generateToken(user.getEmail());
        return buildAuthResponse(token, user);
    }

    public EncryptionStatusResponse getEncryptionStatus(String email) {
        User user = getUserByEmail(email);
        return new EncryptionStatusResponse(
                Boolean.TRUE.equals(user.getEncryptionEnabled()),
                user.getEncryptionSalt(),
                user.getRecoveryKeyEncryptedMaster()
        );
    }

    @Transactional
    public void setupEncryption(String email, SetupEncryptionRequest request) {
        User user = getUserByEmail(email);
        user.setEncryptionEnabled(true);
        user.setEncryptionSalt(request.getSalt());
        user.setRecoveryKeyEncryptedMaster(request.getRecoveryKeyEncryptedMaster());
        user.setRecoveryKeyHash(request.getRecoveryKeyHash());
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = getUserByEmail(email);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));

        if (request.getNewSalt() != null) {
            user.setEncryptionSalt(request.getNewSalt());
        }
        if (request.getRecoveryKeyEncryptedMaster() != null) {
            user.setRecoveryKeyEncryptedMaster(request.getRecoveryKeyEncryptedMaster());
        }
        if (request.getRecoveryKeyHash() != null) {
            user.setRecoveryKeyHash(request.getRecoveryKeyHash());
        }
        userRepository.save(user);
    }

    @Transactional
    public AuthResponse recover(RecoveryRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRecoveryKeyHash() == null) {
            throw new RuntimeException("Recovery not set up for this account");
        }

        if (!request.getRecoveryKey().equals(user.getRecoveryKeyHash())) {
            throw new RuntimeException("Invalid recovery key");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setEncryptionSalt(request.getNewSalt());
        user.setRecoveryKeyEncryptedMaster(request.getNewRecoveryKeyEncryptedMaster());
        user.setRecoveryKeyHash(request.getNewRecoveryKeyHash());
        userRepository.save(user);

        String token = jwtTokenProvider.generateToken(user.getEmail());
        return buildAuthResponse(token, user);
    }

    private AuthResponse buildAuthResponse(String token, User user) {
        return new AuthResponse(
                token,
                user.getEmail(),
                user.getName(),
                Boolean.TRUE.equals(user.getEncryptionEnabled()),
                user.getEncryptionSalt()
        );
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private User createTestUser() {
        User user = new User();
        user.setEmail(TEST_EMAIL);
        user.setPassword(passwordEncoder.encode(TEST_PASSWORD));
        user.setName(TEST_NAME);
        return userRepository.save(user);
    }
}
