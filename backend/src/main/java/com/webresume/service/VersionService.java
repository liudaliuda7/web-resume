package com.webresume.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.webresume.dto.VersionDetailResponse;
import com.webresume.dto.VersionDiffResponse;
import com.webresume.dto.VersionDiffResponse.DiffEntry;
import com.webresume.dto.VersionDiffResponse.DiffType;
import com.webresume.dto.VersionResponse;
import com.webresume.entity.Resume;
import com.webresume.entity.ResumeVersion;
import com.webresume.entity.User;
import com.webresume.repository.ResumeVersionRepository;
import com.webresume.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class VersionService {

    private final ResumeVersionRepository versionRepository;
    private final UserRepository userRepository;
    private final ResumePermissionService permissionService;
    private final ObjectMapper objectMapper;

    public VersionService(ResumeVersionRepository versionRepository,
                         UserRepository userRepository,
                         ResumePermissionService permissionService) {
        this.versionRepository = versionRepository;
        this.userRepository = userRepository;
        this.permissionService = permissionService;
        this.objectMapper = new ObjectMapper();
    }

    @Transactional
    public VersionResponse createVersion(Long resumeId, String email, String message) {
        Resume resume = permissionService.getResumeWithEditPermission(resumeId, email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        int nextVersion = versionRepository.findTopByResumeIdOrderByVersionNumberDesc(resumeId)
            .map(v -> v.getVersionNumber() + 1)
            .orElse(1);

        ResumeVersion version = new ResumeVersion();
        version.setResume(resume);
        version.setVersionNumber(nextVersion);
        version.setData(resume.getData());
        version.setSavedBy(user);
        version.setMessage(message);
        version = versionRepository.save(version);

        return toResponse(version);
    }

    @Transactional(readOnly = true)
    public List<VersionResponse> listVersions(Long resumeId, String email) {
        permissionService.getResumeWithViewPermission(resumeId, email);
        return versionRepository.findByResumeIdOrderByVersionNumberDesc(resumeId)
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VersionDetailResponse getVersion(Long resumeId, Integer versionNumber, String email) {
        permissionService.getResumeWithViewPermission(resumeId, email);
        ResumeVersion version = versionRepository.findByResumeIdAndVersionNumber(resumeId, versionNumber)
            .orElseThrow(() -> new RuntimeException("Version not found"));
        return toDetailResponse(version);
    }

    @Transactional(readOnly = true)
    public VersionDiffResponse diffVersions(Long resumeId, Integer from, Integer to, String email) {
        Resume resume = permissionService.getResumeWithViewPermission(resumeId, email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (Boolean.TRUE.equals(user.getEncryptionEnabled())) {
            return new VersionDiffResponse(from, to, Collections.emptyList());
        }

        ResumeVersion fromVersion = versionRepository.findByResumeIdAndVersionNumber(resumeId, from)
            .orElseThrow(() -> new RuntimeException("Version " + from + " not found"));
        ResumeVersion toVersion = versionRepository.findByResumeIdAndVersionNumber(resumeId, to)
            .orElseThrow(() -> new RuntimeException("Version " + to + " not found"));

        List<DiffEntry> changes = computeDiff(fromVersion.getData(), toVersion.getData());
        return new VersionDiffResponse(from, to, changes);
    }

    @Transactional
    public VersionResponse rollback(Long resumeId, Integer versionNumber, String email) {
        Resume resume = permissionService.getResumeWithEditPermission(resumeId, email);
        ResumeVersion targetVersion = versionRepository.findByResumeIdAndVersionNumber(resumeId, versionNumber)
            .orElseThrow(() -> new RuntimeException("Version not found"));

        resume.setData(targetVersion.getData());

        return createVersion(resumeId, email, "Rollback to version " + versionNumber);
    }

    private List<DiffEntry> computeDiff(byte[] fromData, byte[] toData) {
        List<DiffEntry> changes = new ArrayList<>();
        try {
            JsonNode fromNode = objectMapper.readTree(fromData);
            JsonNode toNode = objectMapper.readTree(toData);
            diffNodes(fromNode, toNode, "", changes);
        } catch (Exception e) {
            changes.add(new DiffEntry("root", DiffType.MODIFIED,
                    new String(fromData, java.nio.charset.StandardCharsets.UTF_8),
                    new String(toData, java.nio.charset.StandardCharsets.UTF_8)));
        }
        return changes;
    }

    private void diffNodes(JsonNode from, JsonNode to, String path, List<DiffEntry> changes) {
        if (from == null && to == null) return;
        if (from == null) {
            changes.add(new DiffEntry(path, DiffType.ADDED, null, to.toString()));
            return;
        }
        if (to == null) {
            changes.add(new DiffEntry(path, DiffType.REMOVED, from.toString(), null));
            return;
        }
        if (from.equals(to)) return;

        if (from.isObject() && to.isObject()) {
            Set<String> allFields = new HashSet<>();
            from.fieldNames().forEachRemaining(allFields::add);
            to.fieldNames().forEachRemaining(allFields::add);

            for (String field : allFields) {
                String childPath = path.isEmpty() ? field : path + "." + field;
                JsonNode fromChild = from.get(field);
                JsonNode toChild = to.get(field);

                if (isArrayOfIdentifiableItems(field)) {
                    diffIdentifiableArray(fromChild, toChild, childPath, changes);
                } else {
                    diffNodes(fromChild, toChild, childPath, changes);
                }
            }
        } else if (from.isArray() && to.isArray()) {
            diffGenericArray(from, to, path, changes);
        } else {
            changes.add(new DiffEntry(path, DiffType.MODIFIED, from.toString(), to.toString()));
        }
    }

    private boolean isArrayOfIdentifiableItems(String field) {
        return "workExperience".equals(field) || "education".equals(field) || "skills".equals(field);
    }

    private void diffIdentifiableArray(JsonNode from, JsonNode to, String path, List<DiffEntry> changes) {
        if (from == null) from = objectMapper.createArrayNode();
        if (to == null) to = objectMapper.createArrayNode();

        Map<String, JsonNode> fromMap = new LinkedHashMap<>();
        Map<String, JsonNode> toMap = new LinkedHashMap<>();

        for (JsonNode item : from) {
            String id = item.has("id") ? item.get("id").asText() : UUID.randomUUID().toString();
            fromMap.put(id, item);
        }
        for (JsonNode item : to) {
            String id = item.has("id") ? item.get("id").asText() : UUID.randomUUID().toString();
            toMap.put(id, item);
        }

        for (Map.Entry<String, JsonNode> entry : fromMap.entrySet()) {
            String id = entry.getKey();
            if (!toMap.containsKey(id)) {
                changes.add(new DiffEntry(path + "[" + id + "]", DiffType.REMOVED, entry.getValue().toString(), null));
            } else {
                diffNodes(entry.getValue(), toMap.get(id), path + "[" + id + "]", changes);
            }
        }

        for (Map.Entry<String, JsonNode> entry : toMap.entrySet()) {
            if (!fromMap.containsKey(entry.getKey())) {
                changes.add(new DiffEntry(path + "[" + entry.getKey() + "]", DiffType.ADDED, null, entry.getValue().toString()));
            }
        }
    }

    private void diffGenericArray(JsonNode from, JsonNode to, String path, List<DiffEntry> changes) {
        int maxLen = Math.max(from.size(), to.size());
        for (int i = 0; i < maxLen; i++) {
            String itemPath = path + "[" + i + "]";
            JsonNode fromItem = i < from.size() ? from.get(i) : null;
            JsonNode toItem = i < to.size() ? to.get(i) : null;
            diffNodes(fromItem, toItem, itemPath, changes);
        }
    }

    private VersionResponse toResponse(ResumeVersion version) {
        User savedBy = version.getSavedBy();
        return new VersionResponse(
            version.getId(),
            version.getVersionNumber(),
            savedBy.getName(),
            savedBy.getEmail(),
            version.getMessage(),
            version.getCreatedAt().toString()
        );
    }

    private VersionDetailResponse toDetailResponse(ResumeVersion version) {
        User savedBy = version.getSavedBy();
        return new VersionDetailResponse(
            version.getId(),
            version.getVersionNumber(),
            savedBy.getName(),
            savedBy.getEmail(),
            version.getMessage(),
            version.getCreatedAt().toString(),
            version.getData()
        );
    }
}
