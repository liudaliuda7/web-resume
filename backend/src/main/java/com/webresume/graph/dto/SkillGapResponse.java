package com.webresume.graph.dto;

import java.util.List;

public record SkillGapResponse(
        String targetPosition,
        List<MissingSkill> missingSkills,
        List<String> existingRelevantSkills
) {
    public record MissingSkill(String name, String category, int frequency) {}
}
