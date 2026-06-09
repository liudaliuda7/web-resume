package com.webresume.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.webresume.dto.TemplateRequest;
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
public class TemplateService {

    private final TemplateRepository templateRepository;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final ObjectMapper objectMapper;

    public TemplateService(TemplateRepository templateRepository, UserRepository userRepository, ResumeRepository resumeRepository, ObjectMapper objectMapper) {
        this.templateRepository = templateRepository;
        this.userRepository = userRepository;
        this.resumeRepository = resumeRepository;
        this.objectMapper = objectMapper;
    }

    public List<TemplateResponse> listByUser(String email) {
        User user = getUserByEmail(email);
        return templateRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public TemplateResponse getById(Long id, String email) {
        User user = getUserByEmail(email);
        Template template = templateRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Template not found"));
        return toResponse(template);
    }

    public TemplateResponse create(TemplateRequest request, String email) {
        validateJsonFields(request);
        User user = getUserByEmail(email);
        Template template = new Template();
        template.setName(request.getName());
        template.setLayout(request.getLayout());
        template.setColors(request.getColors());
        template.setFont(request.getFont());
        template.setSections(request.getSections());
        template.setUser(user);
        template = templateRepository.save(template);
        return toResponse(template);
    }

    public TemplateResponse update(Long id, TemplateRequest request, String email) {
        validateJsonFields(request);
        User user = getUserByEmail(email);
        Template template = templateRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Template not found"));
        template.setName(request.getName());
        template.setLayout(request.getLayout());
        template.setColors(request.getColors());
        template.setFont(request.getFont());
        template.setSections(request.getSections());
        template = templateRepository.save(template);
        return toResponse(template);
    }

    @Transactional
    public void delete(Long id, String email) {
        User user = getUserByEmail(email);
        Template template = templateRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Template not found"));
        // Nullify references in resumes before deleting
        List<Resume> referencing = resumeRepository.findByTemplate(template);
        for (Resume resume : referencing) {
            resume.setTemplate(null);
        }
        resumeRepository.saveAll(referencing);
        templateRepository.delete(template);
    }

    private void validateJsonFields(TemplateRequest request) {
        validateJson(request.getColors(), "colors");
        validateJson(request.getFont(), "font");
        validateJson(request.getSections(), "sections");
    }

    private void validateJson(String json, String fieldName) {
        try {
            objectMapper.readTree(json);
        } catch (Exception e) {
            throw new RuntimeException("Invalid JSON format for field '" + fieldName + "': " + e.getMessage());
        }
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private TemplateResponse toResponse(Template template) {
        return new TemplateResponse(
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
}
