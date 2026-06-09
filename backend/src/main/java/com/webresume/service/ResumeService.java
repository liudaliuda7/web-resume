package com.webresume.service;

import com.webresume.dto.ResumeRequest;
import com.webresume.dto.ResumeResponse;
import com.webresume.dto.TemplateResponse;
import com.webresume.entity.Resume;
import com.webresume.entity.Template;
import com.webresume.entity.User;
import com.webresume.repository.ResumeRepository;
import com.webresume.repository.TemplateRepository;
import com.webresume.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final TemplateRepository templateRepository;

    public ResumeService(ResumeRepository resumeRepository, UserRepository userRepository, TemplateRepository templateRepository) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.templateRepository = templateRepository;
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> listByUser(String email) {
        User user = getUserByEmail(email);
        return resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResumeResponse getById(Long id, String email) {
        User user = getUserByEmail(email);
        Resume resume = resumeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        return toResponse(resume);
    }

    @Transactional
    public ResumeResponse create(ResumeRequest request, String email) {
        User user = getUserByEmail(email);
        Resume resume = new Resume();
        resume.setTitle(request.getTitle());
        resume.setData(request.getData());
        resume.setUser(user);
        applyTemplate(resume, request.getTemplateId(), user.getId());
        resume = resumeRepository.save(resume);
        return toResponse(resume);
    }

    @Transactional
    public ResumeResponse update(Long id, ResumeRequest request, String email) {
        User user = getUserByEmail(email);
        Resume resume = resumeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        resume.setTitle(request.getTitle());
        resume.setData(request.getData());
        applyTemplate(resume, request.getTemplateId(), user.getId());
        resume = resumeRepository.save(resume);
        return toResponse(resume);
    }

    @Transactional
    public void delete(Long id, String email) {
        User user = getUserByEmail(email);
        Resume resume = resumeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        resumeRepository.delete(resume);
    }

    private void applyTemplate(Resume resume, Long templateId, Long userId) {
        if (templateId != null) {
            Template template = templateRepository.findByIdAndUserId(templateId, userId)
                    .orElseThrow(() -> new RuntimeException("Template not found"));
            resume.setTemplate(template);
        } else {
            resume.setTemplate(null);
        }
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private ResumeResponse toResponse(Resume resume) {
        TemplateResponse templateResponse = null;
        Template template = resume.getTemplate();
        if (template != null) {
            templateResponse = new TemplateResponse(
                    template.getId(),
                    template.getName(),
                    template.getLayout(),
                    template.getColors(),
                    template.getFont(),
                    template.getSections(),
                    template.getCreatedAt().toString(),
                    template.getUpdatedAt().toString()
            );
        }
        return new ResumeResponse(
                resume.getId(),
                resume.getTitle(),
                resume.getData(),
                templateResponse,
                resume.getCreatedAt().toString(),
                resume.getUpdatedAt().toString()
        );
    }
}
