package com.webresume.service;

import com.webresume.dto.ResumeListResponse;
import com.webresume.dto.ResumeRequest;
import com.webresume.dto.ResumeResponse;
import com.webresume.dto.ResumeBatchUpdateRequest;
import com.webresume.dto.TemplateResponse;
import com.webresume.entity.*;
import com.webresume.repository.ResumeCollaboratorRepository;
import com.webresume.repository.ResumeRepository;
import com.webresume.repository.TemplateRepository;
import com.webresume.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final TemplateRepository templateRepository;
    private final ResumeCollaboratorRepository collaboratorRepository;
    private final ResumePermissionService permissionService;
    private final ResumeBlockService blockService;

    public ResumeService(ResumeRepository resumeRepository, UserRepository userRepository,
                         TemplateRepository templateRepository,
                         ResumeCollaboratorRepository collaboratorRepository,
                         ResumePermissionService permissionService,
                         ResumeBlockService blockService) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.templateRepository = templateRepository;
        this.collaboratorRepository = collaboratorRepository;
        this.permissionService = permissionService;
        this.blockService = blockService;
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> listByUser(String email) {
        User user = getUserByEmail(email);
        List<ResumeResponse> owned = resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(r -> toResponse(r, user))
                .collect(Collectors.toList());
        return owned;
    }

    @Transactional(readOnly = true)
    public List<ResumeListResponse> listByUserLite(String email) {
        User user = getUserByEmail(email);
        return resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(r -> new ResumeListResponse(
                        r.getId(),
                        r.getTitle(),
                        r.getCreatedAt().toString(),
                        r.getUpdatedAt().toString()
                ))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> listSharedWithUser(String email) {
        User user = getUserByEmail(email);
        List<ResumeCollaborator> collaborations = collaboratorRepository.findByUserIdAndStatus(
            user.getId(), InvitationStatus.ACCEPTED);
        return collaborations.stream()
                .map(c -> toResponse(c.getResume(), user))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> listAllAccessible(String email) {
        List<ResumeResponse> all = new ArrayList<>(listByUser(email));
        all.addAll(listSharedWithUser(email));
        return all;
    }

    @Transactional(readOnly = true)
    public ResumeResponse getById(Long id, String email) {
        Resume resume = permissionService.getResumeWithViewPermission(id, email);
        User user = getUserByEmail(email);
        return toResponse(resume, user);
    }

    @Transactional
    public ResumeResponse create(ResumeRequest request, String email) {
        User user = getUserByEmail(email);
        Resume resume = new Resume();
        resume.setTitle(request.getTitle());
        resume.setData(request.getData());
        resume.setUser(user);
        applyTemplate(resume, request.getTemplateId(), user.getId());
        if (!Boolean.TRUE.equals(user.getEncryptionEnabled())) {
            blockService.syncBlocksFromJson(resume, request.getData());
        }
        resume = resumeRepository.save(resume);
        return toResponse(resume, user);
    }

    @Transactional
    public ResumeResponse update(Long id, ResumeRequest request, String email) {
        Resume resume = permissionService.getResumeWithEditPermission(id, email);
        resume.setTitle(request.getTitle());
        resume.setData(request.getData());
        User user = getUserByEmail(email);
        applyTemplate(resume, request.getTemplateId(), user.getId());
        if (!Boolean.TRUE.equals(user.getEncryptionEnabled())) {
            blockService.syncBlocksFromJson(resume, request.getData());
        }
        resume = resumeRepository.save(resume);
        return toResponse(resume, user);
    }

    @Transactional
    public void batchUpdateData(String email, ResumeBatchUpdateRequest request) {
        User user = getUserByEmail(email);
        for (ResumeBatchUpdateRequest.ResumeBatchItem item : request.getItems()) {
            Resume resume = resumeRepository.findByIdAndUserId(item.getId(), user.getId())
                    .orElseThrow(() -> new RuntimeException("Resume not found: " + item.getId()));
            resume.setData(item.getData());
            if (Boolean.TRUE.equals(user.getEncryptionEnabled())) {
                resume.getBlocks().clear();
            }
            resumeRepository.save(resume);
        }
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

    private ResumeResponse toResponse(Resume resume, User user) {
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

        byte[] responseData;
        if (Boolean.TRUE.equals(user.getEncryptionEnabled())) {
            responseData = resume.getData();
        } else {
            responseData = blockService.assembleV2Json(resume);
        }

        return new ResumeResponse(
                resume.getId(),
                resume.getTitle(),
                responseData,
                templateResponse,
                resume.getCreatedAt().toString(),
                resume.getUpdatedAt().toString()
        );
    }
}
