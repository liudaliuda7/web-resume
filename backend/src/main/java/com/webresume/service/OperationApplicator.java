package com.webresume.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.webresume.dto.ws.OperationMessage;
import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;

@Component
public class OperationApplicator {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ConcurrentHashMap<Long, CrdtState> crdtStates = new ConcurrentHashMap<>();

    public CrdtState getCrdtState(Long resumeId) {
        return crdtStates.computeIfAbsent(resumeId, k -> new CrdtState());
    }

    public void removeCrdtState(Long resumeId) {
        crdtStates.remove(resumeId);
    }

    public ApplyResult apply(Long resumeId, String jsonData, OperationMessage operation) {
        CrdtState crdt = getCrdtState(resumeId);
        long serverLamport = crdt.tick(operation.getLamportTimestamp());
        operation.setLamportTimestamp(serverLamport);

        try {
            ObjectNode root = (ObjectNode) objectMapper.readTree(jsonData);
            boolean applied = applyOperation(root, operation, crdt);
            if (applied) {
                return new ApplyResult(objectMapper.writeValueAsString(root), true, serverLamport);
            }
            return new ApplyResult(jsonData, false, serverLamport);
        } catch (Exception e) {
            throw new RuntimeException("Failed to apply operation: " + e.getMessage(), e);
        }
    }

    private boolean isV2Format(ObjectNode root) {
        return root.has("blocks") && root.get("blocks").isArray();
    }

    private boolean applyOperation(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        return switch (operation.getType()) {
            case UPDATE_FIELD -> applyUpdateField(root, operation, crdt);
            case INSERT_ITEM -> applyInsertItem(root, operation, crdt);
            case REMOVE_ITEM -> applyRemoveItem(root, operation, crdt);
            case UPDATE_ITEM -> applyUpdateItem(root, operation, crdt);
            case REORDER_ITEM -> applyReorderItem(root, operation, crdt);
            case INSERT_BLOCK -> applyInsertBlock(root, operation, crdt);
            case REMOVE_BLOCK -> applyRemoveBlock(root, operation, crdt);
            case REORDER_BLOCK -> applyReorderBlock(root, operation, crdt);
            case UPDATE_BLOCK_META -> applyUpdateBlockMeta(root, operation, crdt);
        };
    }

    private ObjectNode findBlockById(ObjectNode root, String blockId) {
        if (!isV2Format(root)) return null;
        ArrayNode blocks = (ArrayNode) root.get("blocks");
        for (int i = 0; i < blocks.size(); i++) {
            JsonNode block = blocks.get(i);
            if (block.isObject() && block.has("id") && block.get("id").asText().equals(blockId)) {
                return (ObjectNode) block;
            }
        }
        return null;
    }

    private JsonNode resolveSection(ObjectNode root, String section) {
        if (isV2Format(root)) {
            ObjectNode block = findBlockById(root, section);
            if (block != null && block.has("data")) {
                return block.get("data");
            }
            return null;
        }
        return root.get(section);
    }

    private boolean applyUpdateField(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String field = operation.getField();
        Object value = operation.getValue();
        String locale = operation.getLocale();
        String key = locale != null
                ? CrdtState.fieldKey(section, field + "." + locale)
                : CrdtState.fieldKey(section, field);

        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        JsonNode sectionNode = resolveSection(root, section);
        if (sectionNode != null && sectionNode.isObject()) {
            ObjectNode sectionObj = (ObjectNode) sectionNode;
            if (locale != null) {
                JsonNode fieldNode = sectionObj.get(field);
                ObjectNode localeMap;
                if (fieldNode != null && fieldNode.isObject()) {
                    localeMap = (ObjectNode) fieldNode;
                } else {
                    localeMap = objectMapper.createObjectNode();
                    if (fieldNode != null && fieldNode.isTextual()) {
                        localeMap.put(locale, fieldNode.asText());
                    }
                }
                if (value == null) {
                    localeMap.putNull(locale);
                } else {
                    localeMap.put(locale, value.toString());
                }
                sectionObj.set(field, localeMap);
            } else {
                if (value == null) {
                    sectionObj.putNull(field);
                } else if (value instanceof java.util.Map) {
                    sectionObj.set(field, objectMapper.valueToTree(value));
                } else {
                    sectionObj.put(field, value.toString());
                }
            }
            return true;
        }
        return false;
    }

    private boolean applyInsertItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        Object value = operation.getValue();

        JsonNode dataNode = resolveSection(root, section);
        ArrayNode array = findArrayInData(dataNode);
        if (array == null) return false;

        try {
            JsonNode newItem = objectMapper.valueToTree(value);
            String itemId = newItem.has("id") ? newItem.get("id").asText() : operation.getItemId();

            if (itemId != null) {
                crdt.recordItemAdd(section, itemId, operation.getLamportTimestamp(), operation.getClientId());
                int existingIndex = findItemIndex(array, itemId);
                if (existingIndex >= 0) {
                    array.set(existingIndex, newItem);
                    return true;
                }
            }

            String afterItemId = operation.getAfterItemId();
            if (afterItemId != null) {
                int insertIndex = findItemIndex(array, afterItemId);
                if (insertIndex >= 0) {
                    array.insert(insertIndex + 1, newItem);
                } else {
                    array.add(newItem);
                }
            } else {
                array.add(newItem);
            }
            return true;
        } catch (Exception e) {
            throw new RuntimeException("Failed to insert item", e);
        }
    }

    private boolean applyRemoveItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String itemId = operation.getItemId();

        boolean shouldRemove = crdt.recordItemRemove(section, itemId, operation.getLamportTimestamp(), operation.getClientId());
        if (!shouldRemove) return false;

        JsonNode dataNode = resolveSection(root, section);
        ArrayNode array = findArrayInData(dataNode);
        if (array == null) return false;

        int index = findItemIndex(array, itemId);
        if (index >= 0) {
            array.remove(index);
            return true;
        }
        return false;
    }

    private boolean applyUpdateItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String itemId = operation.getItemId();
        String field = operation.getField();
        Object value = operation.getValue();
        String locale = operation.getLocale();

        if (!crdt.isItemPresent(section, itemId)) {
            crdt.recordItemAdd(section, itemId, operation.getLamportTimestamp(), operation.getClientId());
        }

        String key = locale != null
                ? CrdtState.itemFieldKey(section, itemId, field + "." + locale)
                : CrdtState.itemFieldKey(section, itemId, field);
        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        JsonNode dataNode = resolveSection(root, section);
        ArrayNode array = findArrayInData(dataNode);
        if (array == null) return false;

        int index = findItemIndex(array, itemId);
        if (index < 0) return false;

        JsonNode item = array.get(index);
        if (item.isObject()) {
            ObjectNode itemObj = (ObjectNode) item;
            if (locale != null) {
                JsonNode fieldNode = itemObj.get(field);
                ObjectNode localeMap;
                if (fieldNode != null && fieldNode.isObject()) {
                    localeMap = (ObjectNode) fieldNode;
                } else {
                    localeMap = objectMapper.createObjectNode();
                    if (fieldNode != null && fieldNode.isTextual()) {
                        localeMap.put(locale, fieldNode.asText());
                    }
                }
                if (value == null) {
                    localeMap.putNull(locale);
                } else {
                    localeMap.put(locale, value.toString());
                }
                itemObj.set(field, localeMap);
            } else {
                if (value == null) {
                    itemObj.putNull(field);
                } else if (value instanceof java.util.List) {
                    itemObj.set(field, objectMapper.valueToTree(value));
                } else if (value instanceof java.util.Map) {
                    itemObj.set(field, objectMapper.valueToTree(value));
                } else {
                    itemObj.put(field, value.toString());
                }
            }
            return true;
        }
        return false;
    }

    private boolean applyReorderItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String itemId = operation.getItemId();
        Integer targetIndex = operation.getIndex();

        if (targetIndex == null) return false;

        String key = CrdtState.itemFieldKey(section, itemId, "__position__");
        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        JsonNode dataNode = resolveSection(root, section);
        ArrayNode array = findArrayInData(dataNode);
        if (array == null) return false;

        int currentIndex = findItemIndex(array, itemId);
        if (currentIndex < 0) return false;

        JsonNode item = array.get(currentIndex);
        array.remove(currentIndex);
        int insertAt = Math.min(targetIndex, array.size());
        array.insert(insertAt, item);
        return true;
    }

    private boolean applyInsertBlock(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        if (!isV2Format(root)) return false;

        ArrayNode blocks = (ArrayNode) root.get("blocks");
        Object value = operation.getValue();
        if (value == null) return false;

        try {
            JsonNode newBlock = objectMapper.valueToTree(value);
            String blockId = newBlock.has("id") ? newBlock.get("id").asText() : operation.getItemId();

            if (blockId != null) {
                crdt.recordItemAdd("blocks", blockId, operation.getLamportTimestamp(), operation.getClientId());
            }

            blocks.add(newBlock);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean applyRemoveBlock(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        if (!isV2Format(root)) return false;

        String blockId = operation.getItemId();
        if (blockId == null) return false;

        boolean shouldRemove = crdt.recordItemRemove("blocks", blockId, operation.getLamportTimestamp(), operation.getClientId());
        if (!shouldRemove) return false;

        ArrayNode blocks = (ArrayNode) root.get("blocks");
        for (int i = 0; i < blocks.size(); i++) {
            JsonNode block = blocks.get(i);
            if (block.has("id") && block.get("id").asText().equals(blockId)) {
                if (block.has("removable") && !block.get("removable").asBoolean()) {
                    return false;
                }
                blocks.remove(i);
                return true;
            }
        }
        return false;
    }

    private boolean applyReorderBlock(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        if (!isV2Format(root)) return false;

        String blockId = operation.getItemId();
        Integer targetOrder = operation.getIndex();
        if (blockId == null || targetOrder == null) return false;

        String key = CrdtState.itemFieldKey("blocks", blockId, "__order__");
        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        ObjectNode block = findBlockById(root, blockId);
        if (block != null) {
            block.put("order", targetOrder);
            return true;
        }
        return false;
    }

    private boolean applyUpdateBlockMeta(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        if (!isV2Format(root)) return false;

        String blockId = operation.getSection();
        String field = operation.getField();
        Object value = operation.getValue();

        if (blockId == null || field == null) return false;

        String key = CrdtState.fieldKey("block_meta_" + blockId, field);
        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        ObjectNode block = findBlockById(root, blockId);
        if (block != null) {
            if (value == null) {
                block.putNull(field);
            } else if (value instanceof Boolean) {
                block.put(field, (Boolean) value);
            } else {
                block.put(field, value.toString());
            }
            return true;
        }
        return false;
    }

    private ArrayNode findArrayInData(JsonNode dataNode) {
        if (dataNode == null) return null;

        if (dataNode.isArray()) {
            return (ArrayNode) dataNode;
        }

        if (dataNode.isObject()) {
            for (var it = dataNode.fields(); it.hasNext(); ) {
                var entry = it.next();
                if (entry.getValue().isArray()) {
                    return (ArrayNode) entry.getValue();
                }
            }
        }
        return null;
    }

    private int findItemIndex(ArrayNode array, String itemId) {
        for (int i = 0; i < array.size(); i++) {
            JsonNode item = array.get(i);
            if (item.has("id") && item.get("id").asText().equals(itemId)) {
                return i;
            }
        }
        return -1;
    }

    public static class ApplyResult {
        private final String data;
        private final boolean applied;
        private final long serverLamport;

        public ApplyResult(String data, boolean applied, long serverLamport) {
            this.data = data;
            this.applied = applied;
            this.serverLamport = serverLamport;
        }

        public String getData() { return data; }
        public boolean isApplied() { return applied; }
        public long getServerLamport() { return serverLamport; }
    }
}
