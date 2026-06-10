package com.webresume.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.webresume.dto.ws.OperationMessage;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * CRDT-aware operation applicator.
 *
 * Uses CrdtState per resume to enforce:
 * - LWW-Register semantics for field updates (only accept if Lamport timestamp is newer)
 * - OR-Set (add-wins) semantics for array item membership (concurrent add + remove → keep)
 * - Causal ordering via Lamport timestamps
 *
 * Each operation is tagged with (lamportTimestamp, clientId) by the sender.
 * The server advances its Lamport clock on each received op and assigns a server timestamp.
 */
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

    /**
     * Apply an operation with CRDT conflict resolution.
     * Returns the new JSON state, or null if the operation was rejected (stale).
     */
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

    private boolean applyOperation(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        return switch (operation.getType()) {
            case UPDATE_FIELD -> applyUpdateField(root, operation, crdt);
            case INSERT_ITEM -> applyInsertItem(root, operation, crdt);
            case REMOVE_ITEM -> applyRemoveItem(root, operation, crdt);
            case UPDATE_ITEM -> applyUpdateItem(root, operation, crdt);
            case REORDER_ITEM -> applyReorderItem(root, operation, crdt);
        };
    }

    /**
     * LWW-Register: only update if this write is causally newer than the last write to this field.
     */
    private boolean applyUpdateField(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String field = operation.getField();
        Object value = operation.getValue();
        String key = CrdtState.fieldKey(section, field);

        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        JsonNode sectionNode = root.get(section);
        if (sectionNode != null && sectionNode.isObject()) {
            ObjectNode sectionObj = (ObjectNode) sectionNode;
            if (value == null) {
                sectionObj.putNull(field);
            } else {
                sectionObj.put(field, value.toString());
            }
            return true;
        }
        return false;
    }

    /**
     * OR-Set ADD: record the add in CRDT state. Always succeeds for inserts
     * (add-wins means even if a concurrent remove happened, the item will be re-added).
     */
    private boolean applyInsertItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        Object value = operation.getValue();

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) {
            root.putArray(section);
            sectionNode = root.get(section);
        }

        ArrayNode array = (ArrayNode) sectionNode;
        try {
            JsonNode newItem = objectMapper.valueToTree(value);
            String itemId = newItem.has("id") ? newItem.get("id").asText() : operation.getItemId();

            // Record add in OR-Set
            if (itemId != null) {
                crdt.recordItemAdd(section, itemId, operation.getLamportTimestamp(), operation.getClientId());

                // Check if item already exists (re-add after concurrent remove scenario)
                int existingIndex = findItemIndex(array, itemId);
                if (existingIndex >= 0) {
                    // Item already present, update it in place (add-wins re-materialization)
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

    /**
     * OR-Set REMOVE: only actually remove the item if the remove causally dominates the add.
     * With add-wins semantics: if a concurrent add exists with timestamp >= this remove,
     * the item stays (preventing data loss).
     */
    private boolean applyRemoveItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String itemId = operation.getItemId();

        boolean shouldRemove = crdt.recordItemRemove(section, itemId, operation.getLamportTimestamp(), operation.getClientId());

        if (!shouldRemove) {
            // Add-wins: a concurrent add (or more recent add) keeps the item alive
            return false;
        }

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) return false;

        ArrayNode array = (ArrayNode) sectionNode;
        int index = findItemIndex(array, itemId);
        if (index >= 0) {
            array.remove(index);
            return true;
        }
        return false;
    }

    /**
     * LWW-Register per item field: only update if this write is newer.
     * Also checks that the item is still present in the OR-Set (not removed).
     */
    private boolean applyUpdateItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String itemId = operation.getItemId();
        String field = operation.getField();
        Object value = operation.getValue();

        // Check OR-Set: if item has been removed, updating it should re-add it (add-wins)
        // A field update implies the item should exist
        if (!crdt.isItemPresent(section, itemId)) {
            // Item was removed, but this update implies intent to have it exist.
            // Under add-wins semantics for updates: we treat an update as an implicit add.
            crdt.recordItemAdd(section, itemId, operation.getLamportTimestamp(), operation.getClientId());
        }

        String key = CrdtState.itemFieldKey(section, itemId, field);
        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) return false;

        ArrayNode array = (ArrayNode) sectionNode;
        int index = findItemIndex(array, itemId);
        if (index < 0) return false;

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
            return true;
        }
        return false;
    }

    /**
     * Reorder uses LWW on the position. Only the most recent reorder of a given item wins.
     */
    private boolean applyReorderItem(ObjectNode root, OperationMessage operation, CrdtState crdt) {
        String section = operation.getSection();
        String itemId = operation.getItemId();
        Integer targetIndex = operation.getIndex();

        if (targetIndex == null) return false;

        // Use LWW for the "position" of this item
        String key = CrdtState.itemFieldKey(section, itemId, "__position__");
        if (!crdt.shouldAcceptFieldWrite(key, operation.getLamportTimestamp(), operation.getClientId())) {
            return false;
        }

        JsonNode sectionNode = root.get(section);
        if (sectionNode == null || !sectionNode.isArray()) return false;

        ArrayNode array = (ArrayNode) sectionNode;
        int currentIndex = findItemIndex(array, itemId);
        if (currentIndex < 0) return false;

        JsonNode item = array.get(currentIndex);
        array.remove(currentIndex);

        int insertAt = Math.min(targetIndex, array.size());
        array.insert(insertAt, item);
        return true;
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
