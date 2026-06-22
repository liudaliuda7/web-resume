package com.webresume.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.webresume.entity.Resume;
import com.webresume.entity.ResumeBlock;
import com.webresume.repository.ResumeBlockRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class ResumeBlockService {

    private final ResumeBlockRepository blockRepository;
    private final ObjectMapper objectMapper;

    public ResumeBlockService(ResumeBlockRepository blockRepository) {
        this.blockRepository = blockRepository;
        this.objectMapper = new ObjectMapper();
    }

    @Transactional
    public void syncBlocksFromJson(Resume resume, byte[] jsonData) {
        try {
            String jsonStr = new String(jsonData, StandardCharsets.UTF_8);
            JsonNode root = objectMapper.readTree(jsonStr);
            ArrayNode blocksNode = extractBlocks(root);
            if (blocksNode == null) return;

            resume.getBlocks().clear();

            for (JsonNode blockNode : blocksNode) {
                ResumeBlock entity = new ResumeBlock();
                entity.setBlockId(blockNode.path("id").asText(UUID.randomUUID().toString()));
                entity.setType(blockNode.path("type").asText("text"));

                JsonNode labelNode = blockNode.path("label");
                if (labelNode.isObject()) {
                    // Store full locale map as serialized JSON so buildBlockNode
                    // can reconstruct the Localizable object later.
                    entity.setLabel(objectMapper.writeValueAsString(labelNode));
                } else {
                    entity.setLabel(labelNode.asText(""));
                }

                entity.setIcon(blockNode.has("icon") && !blockNode.get("icon").isNull()
                        ? blockNode.get("icon").asText() : null);
                entity.setVisible(blockNode.path("visible").asBoolean(true));
                entity.setBlockOrder(blockNode.path("order").asInt(0));
                entity.setRemovable(blockNode.path("removable").asBoolean(true));
                entity.setData(objectMapper.writeValueAsBytes(blockNode.get("data")));
                entity.setResume(resume);
                resume.getBlocks().add(entity);
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to parse blocks from JSON", e);
        }
    }

    public byte[] assembleV2Json(Resume resume) {
        try {
            List<ResumeBlock> blocks = resume.getBlocks();

            if (blocks == null || blocks.isEmpty()) {
                byte[] rawData = resume.getData();
                if (rawData != null && rawData.length > 0) {
                    String rawStr = new String(rawData, StandardCharsets.UTF_8);
                    JsonNode rawRoot = objectMapper.readTree(rawStr);
                    int version = rawRoot.path("version").asInt(0);
                    if (version == 2 || version == 3) {
                        return rawData;
                    }
                    return migrateV1ToV2(rawData);
                }
                return buildEmptyV2();
            }

            // Check if original data has i18n metadata (V3)
            byte[] rawData = resume.getData();
            JsonNode originalRoot = null;
            boolean isV3 = false;
            if (rawData != null && rawData.length > 0) {
                originalRoot = objectMapper.readTree(new String(rawData, StandardCharsets.UTF_8));
                isV3 = originalRoot.path("version").asInt(0) == 3 && originalRoot.has("i18n");
            }

            ObjectNode root = objectMapper.createObjectNode();
            if (isV3) {
                root.put("version", 3);
                root.set("i18n", originalRoot.get("i18n"));
            } else {
                root.put("version", 2);
            }
            ArrayNode blocksArray = root.putArray("blocks");

            // For V3, we need the original block JSON (with locale-map labels and data)
            // since the entity only stores flattened label. Use the raw data blocks directly.
            if (isV3 && originalRoot.has("blocks") && originalRoot.get("blocks").isArray()) {
                ArrayNode origBlocks = (ArrayNode) originalRoot.get("blocks");
                Map<String, JsonNode> origBlockMap = new HashMap<>();
                for (JsonNode ob : origBlocks) {
                    origBlockMap.put(ob.path("id").asText(), ob);
                }
                for (ResumeBlock block : blocks) {
                    JsonNode origBlock = origBlockMap.get(block.getBlockId());
                    if (origBlock != null) {
                        blocksArray.add(origBlock);
                    } else {
                        blocksArray.add(buildBlockNode(block));
                    }
                }
            } else {
                for (ResumeBlock block : blocks) {
                    blocksArray.add(buildBlockNode(block));
                }
            }

            // Preserve templateConfig if present in original
            if (originalRoot != null && originalRoot.has("templateConfig")) {
                root.set("templateConfig", originalRoot.get("templateConfig"));
            }

            return objectMapper.writeValueAsBytes(root);
        } catch (Exception e) {
            throw new RuntimeException("Failed to assemble JSON", e);
        }
    }

    private ObjectNode buildBlockNode(ResumeBlock block) throws Exception {
        ObjectNode blockNode = objectMapper.createObjectNode();
        blockNode.put("id", block.getBlockId());
        blockNode.put("type", block.getType());

        // Try to restore locale-map label stored as JSON string by syncBlocksFromJson
        String labelStr = block.getLabel();
        if (labelStr != null && labelStr.startsWith("{")) {
            try {
                JsonNode parsed = objectMapper.readTree(labelStr);
                if (parsed.isObject() && !parsed.isNull()) {
                    blockNode.set("label", parsed);
                } else {
                    blockNode.put("label", labelStr);
                }
            } catch (Exception e) {
                blockNode.put("label", labelStr);
            }
        } else {
            blockNode.put("label", labelStr != null ? labelStr : "");
        }

        if (block.getIcon() != null) {
            blockNode.put("icon", block.getIcon());
        }
        blockNode.put("visible", block.getVisible());
        blockNode.put("order", block.getBlockOrder());
        blockNode.put("removable", block.getRemovable());
        blockNode.set("data", objectMapper.readTree(block.getData()));
        return blockNode;
    }

    private ArrayNode extractBlocks(JsonNode root) {
        if (root.has("blocks") && root.get("blocks").isArray()) {
            int version = root.path("version").asInt(0);
            if (version == 2 || version == 3) {
                return (ArrayNode) root.get("blocks");
            }
        }
        return null;
    }

    private byte[] migrateV1ToV2(byte[] v1Data) throws JsonProcessingException {
        String v1Json = new String(v1Data, StandardCharsets.UTF_8);
        JsonNode v1 = objectMapper.readTree(v1Json);

        if (v1.has("version") && v1.get("version").asInt() == 2) {
            return v1Data;
        }

        ObjectNode root = objectMapper.createObjectNode();
        root.put("version", 2);
        ArrayNode blocks = root.putArray("blocks");

        int order = 0;

        if (v1.has("personalInfo")) {
            JsonNode pi = v1.get("personalInfo");
            ObjectNode headerBlock = objectMapper.createObjectNode();
            headerBlock.put("id", UUID.randomUUID().toString());
            headerBlock.put("type", "header");
            headerBlock.put("label", "Header");
            headerBlock.put("icon", "Person");
            headerBlock.put("visible", true);
            headerBlock.put("order", order++);
            headerBlock.put("removable", false);

            ObjectNode headerData = objectMapper.createObjectNode();
            headerData.put("fullName", pi.path("fullName").asText(""));
            headerData.put("email", pi.path("email").asText(""));
            headerData.put("phone", pi.path("phone").asText(""));
            headerData.put("location", pi.path("location").asText(""));
            headerData.put("linkedIn", pi.path("linkedIn").asText(""));
            headerData.put("website", pi.path("website").asText(""));
            headerBlock.set("data", headerData);
            blocks.add(headerBlock);

            String summary = pi.path("summary").asText("");
            if (!summary.isBlank()) {
                ObjectNode textBlock = objectMapper.createObjectNode();
                textBlock.put("id", UUID.randomUUID().toString());
                textBlock.put("type", "text");
                textBlock.put("label", "Professional Summary");
                textBlock.put("icon", "Notes");
                textBlock.put("visible", true);
                textBlock.put("order", order++);
                textBlock.put("removable", true);
                ObjectNode textData = objectMapper.createObjectNode();
                textData.put("content", summary);
                textBlock.set("data", textData);
                blocks.add(textBlock);
            }
        }

        if (v1.has("workExperience") && v1.get("workExperience").isArray() && v1.get("workExperience").size() > 0) {
            ObjectNode workBlock = objectMapper.createObjectNode();
            workBlock.put("id", UUID.randomUUID().toString());
            workBlock.put("type", "timeline");
            workBlock.put("label", "Work Experience");
            workBlock.put("icon", "Work");
            workBlock.put("visible", true);
            workBlock.put("order", order++);
            workBlock.put("removable", true);

            ObjectNode workData = objectMapper.createObjectNode();
            workData.put("variant", "work");
            ArrayNode entries = workData.putArray("entries");
            for (JsonNode w : v1.get("workExperience")) {
                ObjectNode entry = objectMapper.createObjectNode();
                entry.put("id", w.path("id").asText(UUID.randomUUID().toString()));
                entry.put("title", w.path("position").asText(""));
                entry.put("subtitle", w.path("company").asText(""));
                entry.put("startDate", w.path("startDate").asText(""));
                entry.put("endDate", w.path("endDate").asText(""));
                entry.put("description", w.path("description").asText(""));
                entries.add(entry);
            }
            workBlock.set("data", workData);
            blocks.add(workBlock);
        }

        if (v1.has("education") && v1.get("education").isArray() && v1.get("education").size() > 0) {
            ObjectNode eduBlock = objectMapper.createObjectNode();
            eduBlock.put("id", UUID.randomUUID().toString());
            eduBlock.put("type", "timeline");
            eduBlock.put("label", "Education");
            eduBlock.put("icon", "School");
            eduBlock.put("visible", true);
            eduBlock.put("order", order++);
            eduBlock.put("removable", true);

            ObjectNode eduData = objectMapper.createObjectNode();
            eduData.put("variant", "education");
            ArrayNode entries = eduData.putArray("entries");
            for (JsonNode e : v1.get("education")) {
                ObjectNode entry = objectMapper.createObjectNode();
                entry.put("id", e.path("id").asText(UUID.randomUUID().toString()));
                String degree = e.path("degree").asText("");
                String field = e.path("field").asText("");
                String title = degree;
                if (!field.isBlank()) title += " in " + field;
                entry.put("title", title);
                entry.put("subtitle", e.path("institution").asText(""));
                entry.put("startDate", e.path("startDate").asText(""));
                entry.put("endDate", e.path("endDate").asText(""));
                entry.put("description", "");
                entry.put("meta", e.path("gpa").asText(""));
                entries.add(entry);
            }
            eduBlock.set("data", eduData);
            blocks.add(eduBlock);
        }

        if (v1.has("skills") && v1.get("skills").isArray() && v1.get("skills").size() > 0) {
            ObjectNode skillsBlock = objectMapper.createObjectNode();
            skillsBlock.put("id", UUID.randomUUID().toString());
            skillsBlock.put("type", "tagCloud");
            skillsBlock.put("label", "Skills");
            skillsBlock.put("icon", "LocalOffer");
            skillsBlock.put("visible", true);
            skillsBlock.put("order", order++);
            skillsBlock.put("removable", true);

            ObjectNode skillsData = objectMapper.createObjectNode();
            ArrayNode categories = skillsData.putArray("categories");
            for (JsonNode s : v1.get("skills")) {
                ObjectNode cat = objectMapper.createObjectNode();
                cat.put("id", s.path("id").asText(UUID.randomUUID().toString()));
                cat.put("category", s.path("category").asText(""));
                cat.set("items", s.has("items") ? s.get("items") : objectMapper.createArrayNode());
                categories.add(cat);
            }
            skillsBlock.set("data", skillsData);
            blocks.add(skillsBlock);
        }

        return objectMapper.writeValueAsBytes(root);
    }

    private byte[] buildEmptyV2() {
        try {
            ObjectNode root = objectMapper.createObjectNode();
            root.put("version", 2);
            root.putArray("blocks");
            return objectMapper.writeValueAsBytes(root);
        } catch (JsonProcessingException e) {
            return "{\"version\":2,\"blocks\":[]}".getBytes(StandardCharsets.UTF_8);
        }
    }
}
