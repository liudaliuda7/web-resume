package com.webresume.service;

import com.webresume.dto.ResumeRequest;
import com.webresume.dto.ResumeResponse;
import com.webresume.entity.Resume;
import com.webresume.entity.User;
import com.webresume.repository.ResumeRepository;
import com.webresume.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    public ResumeService(ResumeRepository resumeRepository, UserRepository userRepository) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
    }

    public List<ResumeResponse> listByUser(String email) {
        User user = getUserByEmail(email);
        return resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ResumeResponse getById(Long id, String email) {
        User user = getUserByEmail(email);
        Resume resume = resumeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        return toResponse(resume);
    }

    public ResumeResponse create(ResumeRequest request, String email) {
        User user = getUserByEmail(email);
        Resume resume = new Resume();
        resume.setTitle(request.getTitle());
        resume.setData(request.getData());
        resume.setUser(user);
        resume = resumeRepository.save(resume);
        return toResponse(resume);
    }

    public ResumeResponse update(Long id, ResumeRequest request, String email) {
        User user = getUserByEmail(email);
        Resume resume = resumeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        resume.setTitle(request.getTitle());
        resume.setData(request.getData());
        resume = resumeRepository.save(resume);
        return toResponse(resume);
    }

    public void delete(Long id, String email) {
        User user = getUserByEmail(email);
        Resume resume = resumeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        resumeRepository.delete(resume);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private ResumeResponse toResponse(Resume resume) {
        return new ResumeResponse(
                resume.getId(),
                resume.getTitle(),
                resume.getData(),
                resume.getCreatedAt().toString(),
                resume.getUpdatedAt().toString()
        );
    }
}
