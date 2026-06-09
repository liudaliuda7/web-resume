package com.webresume.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.webresume.dto.ws.OperationMessage;
import com.webresume.dto.ws.OperationType;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class OperationApplicator {

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String apply(String jsonData, OperationMessage operation) {
        try {
            ObjectNode root = (ObjectNode) objectMapper.readTree(jsonData);
            applyOperation(root, operation);
            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            throw new RuntimeException("Failed to apply operation: " + e.getMessage(), e);
        }
    }

    private void applyOperation(ObjectNode root, OperationMessage operation) {
        switch (operation.getType()) {
            case UPDATE_FIELD -> applyUpdateField(root, operation);
            case INSERT_ITEM -> applyInsertItem(root, operation);
            case REMOVE_ITEM -> applyRemoveItem(root, operation);
            case UPDATE_ITEM -> applyUpdateItem(root, operation);
            case REORDER_ITEM -> applyReorderItem(root, operation);
        }
    }

    private void applyUpdateField(ObjectNode root, OperationMessage operation) {
        String section = operation.getSection();
        String field = operation.getField();
        Object value = operation.getValue();

        JsonNode sectionNode = root.get(section);
        if (sectionNode != null && sectionNode.isObject()) {
            ObjectNode sectionObj = (ObjectNode) sectionNode;
            if (value == null) {
                sectionObj.putNull(field);
            } else {
                sectionObj.put(field, value.toString());
            }
        }
    }

    private void applyInsertItem(ObjectNode root, OperationMessage operation) {
        String section = operation.getSection();
        Object value = operation.getValue();

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) {
            root.putArray(section);
            sectionNode = root.get(section);
        }

        ArrayNode array = (ArrayNode) sectionNode;
        try {
            JsonNode newItem;
            if (value instanceof Map || value instanceof String) {
                newItem = objectMapper.valueToTree(value);
            } else {
                newItem = objectMapper.valueToTree(value);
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
        } catch (Exception e) {
            throw new RuntimeException("Failed to insert item", e);
        }
    }

    private void applyRemoveItem(ObjectNode root, OperationMessage operation) {
        String section = operation.getSection();
        String itemId = operation.getItemId();

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) return;

        ArrayNode array = (ArrayNode) sectionNode;
        int index = findItemIndex(array, itemId);
        if (index >= 0) {
            array.remove(index);
        }
    }

    private void applyUpdateItem(ObjectNode root, OperationMessage operation) {
        String section = operation.getSection();
        String itemId = operation.getItemId();
        String field = operation.getField();
        Object value = operation.getValue();

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) return;

        ArrayNode array = (ArrayNode) sectionNode;
        int index = findItemIndex(array, itemId);
        if (index < 0) return;

        JsonNode item = array.get(index);
        if (item.isObject()) {
            ObjectNode itemObj = (ObjectNode) item;
            if (value == null) {
                itemObj.putNull(field);
            } else if (value instanceof java.util.List) {
                itemObj.set(field, objectMapper.valueToTree(value));
            } else {
                itemObj.put(field, value.toString());
            }
        }
    }

    private void applyReorderItem(ObjectNode root, OperationMessage operation) {
        String section = operation.getSection();
        String itemId = operation.getItemId();
        Integer targetIndex = operation.getIndex();

        if (targetIndex == null) return;

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) return;

        ArrayNode array = (ArrayNode) sectionNode;
        int currentIndex = findItemIndex(array, itemId);
        if (currentIndex < 0) return;

        JsonNode item = array.get(currentIndex);
        array.remove(currentIndex);

        int insertAt = Math.min(targetIndex, array.size());
        array.insert(insertAt, item);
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
}
