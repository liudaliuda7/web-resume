package com.webresume.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.webresume.entity.TranslationCache;
import com.webresume.repository.TranslationCacheRepository;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

@Service
public class TranslationService {

    private final LlmClient llmClient;
    private final TranslationCacheRepository cacheRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final Set<String> TRANSLATABLE_HEADER_FIELDS = Set.of("fullName", "location");
    private static final Set<String> TRANSLATABLE_TIMELINE_FIELDS = Set.of("title", "subtitle", "description");
    private static final Set<String> TRANSLATABLE_PROJECT_FIELDS = Set.of("name", "description");
    private static final Set<String> TRANSLATABLE_CERTIFICATE_FIELDS = Set.of("name", "issuer");

    public TranslationService(LlmClient llmClient, TranslationCacheRepository cacheRepository) {
        this.llmClient = llmClient;
        this.cacheRepository = cacheRepository;
    }

    public String translateText(String text, String sourceLocale, String targetLocale,
                                List<String> glossaryTerms, String apiKey, String baseUrl, String model) {
        if (text == null || text.isBlank()) return text;

        String hash = computeHash(text, sourceLocale, targetLocale);
        Optional<TranslationCache> cached = cacheRepository.findBySourceHashAndSourceLocaleAndTargetLocale(
                hash, sourceLocale, targetLocale);
        if (cached.isPresent()) {
            return cached.get().getTranslatedText();
        }

        String systemPrompt = buildSystemPrompt(sourceLocale, targetLocale, glossaryTerms);
        String translated = llmClient.chatCompletion(baseUrl, model, systemPrompt, text, apiKey);

        cacheRepository.save(new TranslationCache(hash, sourceLocale, targetLocale, translated));
        return translated;
    }

    public String translateResumeBlocks(String resumeJson, String sourceLocale, String targetLocale,
                                        List<String> glossaryTerms, String apiKey, String baseUrl, String model) {
        try {
            JsonNode root = objectMapper.readTree(resumeJson);
            ArrayNode blocks = (ArrayNode) root.path("blocks");

            for (int i = 0; i < blocks.size(); i++) {
                ObjectNode block = (ObjectNode) blocks.get(i);
                String type = block.path("type").asText();
                ObjectNode data = (ObjectNode) block.path("data");

                translateBlockLabel(block, sourceLocale, targetLocale, glossaryTerms, apiKey, baseUrl, model);
                translateBlockData(data, type, sourceLocale, targetLocale, glossaryTerms, apiKey, baseUrl, model);
            }

            ObjectNode rootObj = (ObjectNode) root;
            ObjectNode i18n = (ObjectNode) rootObj.path("i18n");
            if (i18n != null && !i18n.isMissingNode()) {
                ArrayNode locales = (ArrayNode) i18n.path("locales");
                boolean hasTarget = false;
                for (JsonNode l : locales) {
                    if (l.asText().equals(targetLocale)) { hasTarget = true; break; }
                }
                if (!hasTarget) locales.add(targetLocale);
            }

            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            throw new RuntimeException("Failed to translate resume blocks", e);
        }
    }

    private void translateBlockLabel(ObjectNode block, String srcLocale, String tgtLocale,
                                     List<String> glossary, String apiKey, String baseUrl, String model) {
        JsonNode labelNode = block.path("label");
        if (labelNode.isTextual()) {
            String translated = translateText(labelNode.asText(), srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
            ObjectNode localeMap = objectMapper.createObjectNode();
            localeMap.put(srcLocale, labelNode.asText());
            localeMap.put(tgtLocale, translated);
            block.set("label", localeMap);
        } else if (labelNode.isObject()) {
            String sourceText = labelNode.path(srcLocale).asText("");
            if (!sourceText.isEmpty() && !labelNode.has(tgtLocale)) {
                String translated = translateText(sourceText, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                ((ObjectNode) labelNode).put(tgtLocale, translated);
            }
        }
    }

    private void translateBlockData(ObjectNode data, String type, String srcLocale, String tgtLocale,
                                    List<String> glossary, String apiKey, String baseUrl, String model) {
        switch (type) {
            case "header":
                translateFieldsInObject(data, TRANSLATABLE_HEADER_FIELDS, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
            case "text":
                translateFieldsInObject(data, Set.of("content"), srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
            case "timeline":
                translateEntriesFields(data, "entries", TRANSLATABLE_TIMELINE_FIELDS, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
            case "tagCloud":
                translateEntriesFields(data, "categories", Set.of("category"), srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
            case "list":
                translateEntriesFields(data, "items", Set.of("text"), srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
            case "projects":
                translateEntriesFields(data, "entries", TRANSLATABLE_PROJECT_FIELDS, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
            case "certificates":
                translateEntriesFields(data, "entries", TRANSLATABLE_CERTIFICATE_FIELDS, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                break;
        }
    }

    private void translateFieldsInObject(ObjectNode obj, Set<String> fields, String srcLocale, String tgtLocale,
                                         List<String> glossary, String apiKey, String baseUrl, String model) {
        for (String field : fields) {
            JsonNode value = obj.path(field);
            if (value.isMissingNode()) continue;

            if (value.isTextual()) {
                String src = value.asText();
                if (!src.isEmpty()) {
                    String translated = translateText(src, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                    ObjectNode localeMap = objectMapper.createObjectNode();
                    localeMap.put(srcLocale, src);
                    localeMap.put(tgtLocale, translated);
                    obj.set(field, localeMap);
                }
            } else if (value.isObject()) {
                String src = value.path(srcLocale).asText("");
                if (!src.isEmpty() && !value.has(tgtLocale)) {
                    String translated = translateText(src, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                    ((ObjectNode) value).put(tgtLocale, translated);
                }
            }
        }
    }

    private void translateEntriesFields(ObjectNode data, String arrayField, Set<String> fields,
                                        String srcLocale, String tgtLocale, List<String> glossary,
                                        String apiKey, String baseUrl, String model) {
        JsonNode entries = data.path(arrayField);
        if (entries.isArray()) {
            for (JsonNode entry : entries) {
                if (entry.isObject()) {
                    translateFieldsInObject((ObjectNode) entry, fields, srcLocale, tgtLocale, glossary, apiKey, baseUrl, model);
                }
            }
        }
    }

    private String buildSystemPrompt(String sourceLocale, String targetLocale, List<String> glossaryTerms) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are a professional resume translator. ");
        sb.append("Translate the following text from ").append(getLocaleName(sourceLocale));
        sb.append(" to ").append(getLocaleName(targetLocale)).append(".\n");
        sb.append("Maintain professional resume tone and formatting. Preserve line breaks.\n");
        sb.append("Return ONLY the translated text, nothing else.\n");

        if (glossaryTerms != null && !glossaryTerms.isEmpty()) {
            sb.append("\nIMPORTANT: The following terms MUST NOT be translated (keep exactly as-is):\n");
            for (String term : glossaryTerms) {
                sb.append("- ").append(term).append("\n");
            }
        }
        return sb.toString();
    }

    private String getLocaleName(String code) {
        return switch (code) {
            case "zh" -> "Chinese";
            case "en" -> "English";
            case "ja" -> "Japanese";
            case "ko" -> "Korean";
            case "fr" -> "French";
            case "de" -> "German";
            case "es" -> "Spanish";
            default -> code;
        };
    }

    private String computeHash(String text, String sourceLocale, String targetLocale) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            String input = text + "|" + sourceLocale + "|" + targetLocale;
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}
