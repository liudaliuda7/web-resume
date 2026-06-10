package com.webresume.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.webresume.dto.AtsDimensionScore;
import com.webresume.dto.AtsSuggestion;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AtsAnalysisService {

    private static final Logger log = LoggerFactory.getLogger(AtsAnalysisService.class);
    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    public AtsAnalysisService(LlmClient llmClient) {
        this.llmClient = llmClient;
        this.objectMapper = new ObjectMapper();
    }

    @Async("atsExecutor")
    public void analyzeResume(String resumeJson, String jobDescription, String apiKey,
                              String baseUrl, String model, SseEmitter emitter) {
        try {
            List<AtsDimensionScore> dimensions = new ArrayList<>();
            int totalScore = 0;

            AtsDimensionScore keywords = analyzeKeywords(resumeJson, jobDescription, apiKey, baseUrl, model);
            dimensions.add(keywords);
            totalScore += keywords.getScore();
            emitter.send(SseEmitter.event().name("dimension").data(objectMapper.writeValueAsString(keywords)));

            AtsDimensionScore achievements = analyzeAchievements(resumeJson, apiKey, baseUrl, model);
            dimensions.add(achievements);
            totalScore += achievements.getScore();
            emitter.send(SseEmitter.event().name("dimension").data(objectMapper.writeValueAsString(achievements)));

            AtsDimensionScore format = analyzeFormat(resumeJson, apiKey, baseUrl, model);
            dimensions.add(format);
            totalScore += format.getScore();
            emitter.send(SseEmitter.event().name("dimension").data(objectMapper.writeValueAsString(format)));

            AtsDimensionScore redundancy = analyzeRedundancy(resumeJson, apiKey, baseUrl, model);
            dimensions.add(redundancy);
            totalScore += redundancy.getScore();
            emitter.send(SseEmitter.event().name("dimension").data(objectMapper.writeValueAsString(redundancy)));

            List<AtsSuggestion> suggestions = generateSuggestions(resumeJson, jobDescription, dimensions, apiKey, baseUrl, model);
            emitter.send(SseEmitter.event().name("suggestions").data(objectMapper.writeValueAsString(suggestions)));

            int overallScore = totalScore / 4;
            emitter.send(SseEmitter.event().name("complete").data("{\"overallScore\":" + overallScore + "}"));
            emitter.complete();
        } catch (Exception e) {
            log.error("ATS analysis failed", e);
            try {
                emitter.send(SseEmitter.event().name("error").data("{\"message\":\"" + escapeJson(e.getMessage()) + "\"}"));
                emitter.complete();
            } catch (Exception ex) {
                emitter.completeWithError(ex);
            }
        }
    }

    private AtsDimensionScore analyzeKeywords(String resumeJson, String jobDescription, String apiKey, String baseUrl, String model) {
        String systemPrompt = "You are an ATS keyword analysis expert. Analyze the resume for relevant keywords and industry terms. " +
                "Return ONLY valid JSON (no markdown) with this structure: " +
                "{\"score\": <0-100>, \"summary\": \"<brief summary>\", \"findings\": [\"<finding1>\", \"<finding2>\"]} " +
                "All summary and findings must be in Chinese.";

        String userPrompt = "Analyze keyword relevance in this resume:\n\n" + truncate(resumeJson, 6000);
        if (jobDescription != null && !jobDescription.isBlank()) {
            userPrompt += "\n\nTarget Job Description:\n" + truncate(jobDescription, 2000) +
                    "\n\nCompare resume keywords against this JD. Score higher if keywords match well.";
        } else {
            userPrompt += "\n\nNo specific JD provided. Evaluate general keyword strength for ATS systems.";
        }

        String response = llmClient.chatCompletion(baseUrl, model, systemPrompt, userPrompt, apiKey);
        return parseDimensionResponse("KEYWORDS", response);
    }

    private AtsDimensionScore analyzeAchievements(String resumeJson, String apiKey, String baseUrl, String model) {
        String systemPrompt = "You are a resume achievement analyst. Evaluate whether work experience bullet points contain " +
                "quantified achievements (numbers, percentages, metrics, measurable outcomes). " +
                "Return ONLY valid JSON (no markdown) with this structure: " +
                "{\"score\": <0-100>, \"summary\": \"<brief summary>\", \"findings\": [\"<finding1>\", \"<finding2>\"]} " +
                "All summary and findings must be in Chinese.";

        String userPrompt = "Analyze quantified achievements in this resume's work experience:\n\n" + truncate(resumeJson, 6000) +
                "\n\nScore high if bullet points include specific numbers, percentages, revenue figures, team sizes, etc. " +
                "Findings should list bullet points that LACK quantification.";

        String response = llmClient.chatCompletion(baseUrl, model, systemPrompt, userPrompt, apiKey);
        return parseDimensionResponse("ACHIEVEMENTS", response);
    }

    private AtsDimensionScore analyzeFormat(String resumeJson, String apiKey, String baseUrl, String model) {
        String systemPrompt = "You are an ATS format compliance expert. Evaluate resume structure against best practices: " +
                "standard section headings, consistent date formats, appropriate length, clear hierarchy. " +
                "Return ONLY valid JSON (no markdown) with this structure: " +
                "{\"score\": <0-100>, \"summary\": \"<brief summary>\", \"findings\": [\"<finding1>\", \"<finding2>\"]} " +
                "All summary and findings must be in Chinese.";

        String userPrompt = "Evaluate the structural format of this resume for ATS compatibility:\n\n" + truncate(resumeJson, 6000) +
                "\n\nCheck: section ordering, date format consistency, description length, presence of all standard sections.";

        String response = llmClient.chatCompletion(baseUrl, model, systemPrompt, userPrompt, apiKey);
        return parseDimensionResponse("FORMAT", response);
    }

    private AtsDimensionScore analyzeRedundancy(String resumeJson, String apiKey, String baseUrl, String model) {
        String systemPrompt = "You detect content redundancy in resumes: repeated phrases, overused buzzwords, duplicated information, " +
                "and filler content that adds no value. " +
                "Return ONLY valid JSON (no markdown) with this structure: " +
                "{\"score\": <0-100>, \"summary\": \"<brief summary>\", \"findings\": [\"<finding1>\", \"<finding2>\"]} " +
                "All summary and findings must be in Chinese.";

        String userPrompt = "Detect redundancy and filler content in this resume:\n\n" + truncate(resumeJson, 6000) +
                "\n\nScore HIGH (good) if there is minimal redundancy. Findings should list specific redundant phrases or overused buzzwords.";

        String response = llmClient.chatCompletion(baseUrl, model, systemPrompt, userPrompt, apiKey);
        return parseDimensionResponse("REDUNDANCY", response);
    }

    private List<AtsSuggestion> generateSuggestions(String resumeJson, String jobDescription,
                                                    List<AtsDimensionScore> dimensions, String apiKey,
                                                    String baseUrl, String model) {
        String systemPrompt = "You are an expert resume writer. Generate specific rewrite suggestions for weak parts of the resume. " +
                "Each suggestion must target a specific work experience description or skill entry. " +
                "Return ONLY valid JSON array (no markdown) with this structure: " +
                "[{\"targetType\": \"WORK_EXPERIENCE\" or \"SKILL\", \"targetId\": \"<id from the resume data>\", " +
                "\"field\": \"description\" for work experience or \"items\" for skills, " +
                "\"originalText\": \"<exact original text>\", \"suggestedText\": \"<improved version>\", " +
                "\"reason\": \"<why this change improves ATS score>\"}] " +
                "IMPORTANT: For SKILL type suggestions, originalText and suggestedText must each be a SINGLE skill string (e.g. \"React\"), " +
                "NOT a JSON array. If you want to suggest multiple skill changes, create one suggestion per skill. " +
                "All reason text must be in Chinese.";

        StringBuilder findingsSummary = new StringBuilder();
        for (AtsDimensionScore d : dimensions) {
            findingsSummary.append(d.getDimension()).append(" (score: ").append(d.getScore()).append("): ");
            findingsSummary.append(String.join("; ", d.getFindings())).append("\n");
        }

        String userPrompt = "Based on this resume and analysis findings, generate rewrite suggestions:\n\n" +
                "Resume:\n" + truncate(resumeJson, 5000) +
                "\n\nAnalysis findings:\n" + findingsSummary;

        if (jobDescription != null && !jobDescription.isBlank()) {
            userPrompt += "\n\nTarget Job Description:\n" + truncate(jobDescription, 2000) +
                    "\n\nTailor suggestions to better match this JD.";
        }

        userPrompt += "\n\nGenerate 3-6 specific suggestions. Use the exact 'id' fields from the resume JSON for targetId.";

        String response = llmClient.chatCompletion(baseUrl, model, systemPrompt, userPrompt, apiKey);
        return parseSuggestionsResponse(response);
    }

    private AtsDimensionScore parseDimensionResponse(String dimension, String response) {
        try {
            String json = extractJson(response);
            JsonNode node = objectMapper.readTree(json);
            int score = node.path("score").asInt(50);
            String summary = node.path("summary").asText("Analysis complete");
            List<String> findings = new ArrayList<>();
            JsonNode findingsNode = node.path("findings");
            if (findingsNode.isArray()) {
                for (JsonNode f : findingsNode) {
                    findings.add(f.asText());
                }
            }
            return new AtsDimensionScore(dimension, Math.max(0, Math.min(100, score)), summary, findings);
        } catch (Exception e) {
            log.warn("Failed to parse dimension response for {}: {}", dimension, e.getMessage());
            return new AtsDimensionScore(dimension, 50, "Analysis could not be parsed", List.of());
        }
    }

    private List<AtsSuggestion> parseSuggestionsResponse(String response) {
        try {
            String json = extractJsonArray(response);
            List<Map<String, String>> raw = objectMapper.readValue(json, new TypeReference<>() {});
            List<AtsSuggestion> suggestions = new ArrayList<>();
            for (Map<String, String> item : raw) {
                suggestions.add(new AtsSuggestion(
                        UUID.randomUUID().toString(),
                        item.getOrDefault("targetType", "WORK_EXPERIENCE"),
                        item.getOrDefault("targetId", ""),
                        item.getOrDefault("field", "description"),
                        item.getOrDefault("originalText", ""),
                        item.getOrDefault("suggestedText", ""),
                        item.getOrDefault("reason", "")
                ));
            }
            return suggestions;
        } catch (Exception e) {
            log.warn("Failed to parse suggestions response: {}", e.getMessage());
            return List.of();
        }
    }

    private String extractJson(String text) {
        Matcher m = Pattern.compile("\\{[\\s\\S]*}").matcher(text);
        if (m.find()) return m.group();
        return text;
    }

    private String extractJsonArray(String text) {
        Matcher m = Pattern.compile("\\[[\\s\\S]*]").matcher(text);
        if (m.find()) return m.group();
        return text;
    }

    private String truncate(String text, int maxLength) {
        if (text == null) return "";
        return text.length() <= maxLength ? text : text.substring(0, maxLength);
    }

    private String escapeJson(String text) {
        if (text == null) return "";
        return text.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
    }
}
