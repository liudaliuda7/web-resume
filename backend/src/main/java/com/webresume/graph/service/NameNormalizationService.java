package com.webresume.graph.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class NameNormalizationService {

    private static final Map<String, String> SKILL_SYNONYMS = new HashMap<>();

    static {
        SKILL_SYNONYMS.put("reactjs", "react");
        SKILL_SYNONYMS.put("react.js", "react");
        SKILL_SYNONYMS.put("vuejs", "vue");
        SKILL_SYNONYMS.put("vue.js", "vue");
        SKILL_SYNONYMS.put("angularjs", "angular");
        SKILL_SYNONYMS.put("angular.js", "angular");
        SKILL_SYNONYMS.put("node.js", "nodejs");
        SKILL_SYNONYMS.put("node", "nodejs");
        SKILL_SYNONYMS.put("typescript", "typescript");
        SKILL_SYNONYMS.put("ts", "typescript");
        SKILL_SYNONYMS.put("javascript", "javascript");
        SKILL_SYNONYMS.put("js", "javascript");
        SKILL_SYNONYMS.put("es6", "javascript");
        SKILL_SYNONYMS.put("golang", "go");
        SKILL_SYNONYMS.put("c++", "cpp");
        SKILL_SYNONYMS.put("c#", "csharp");
        SKILL_SYNONYMS.put("dotnet", ".net");
        SKILL_SYNONYMS.put("postgres", "postgresql");
        SKILL_SYNONYMS.put("mongo", "mongodb");
        SKILL_SYNONYMS.put("k8s", "kubernetes");
        SKILL_SYNONYMS.put("aws", "aws");
        SKILL_SYNONYMS.put("amazon web services", "aws");
        SKILL_SYNONYMS.put("gcp", "google cloud");
        SKILL_SYNONYMS.put("google cloud platform", "google cloud");
    }

    public String normalizeSkillName(String raw) {
        if (raw == null || raw.isBlank()) return "";
        String normalized = raw.trim().toLowerCase();
        return SKILL_SYNONYMS.getOrDefault(normalized, normalized);
    }

    public String normalizeCompanyName(String raw) {
        if (raw == null || raw.isBlank()) return "";
        String name = raw.trim();
        name = name.replaceAll("(?i)\\s*(inc\\.?|ltd\\.?|llc|corp\\.?|co\\.?|limited|corporation)\\s*$", "");
        return name.trim();
    }

    public String normalizePositionTitle(String raw) {
        if (raw == null || raw.isBlank()) return "";
        return raw.trim().toLowerCase();
    }

    public String normalizeSchoolName(String raw) {
        if (raw == null || raw.isBlank()) return "";
        return raw.trim();
    }

    public String inferPositionLevel(String title) {
        if (title == null) return "unknown";
        String lower = title.toLowerCase();
        if (lower.contains("intern")) return "intern";
        if (lower.contains("junior") || lower.contains("jr")) return "junior";
        if (lower.contains("senior") || lower.contains("sr")) return "senior";
        if (lower.contains("lead") || lower.contains("principal")) return "lead";
        if (lower.contains("staff")) return "staff";
        if (lower.contains("director")) return "director";
        if (lower.contains("vp") || lower.contains("vice president")) return "vp";
        if (lower.contains("cto") || lower.contains("ceo") || lower.contains("coo")) return "c-level";
        if (lower.contains("manager") || lower.contains("head")) return "manager";
        return "mid";
    }
}
