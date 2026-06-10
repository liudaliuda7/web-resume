package com.webresume.service;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * CRDT metadata state for a single resume editing session.
 *
 * Implements:
 * - Lamport clock for causal ordering
 * - LWW-Register per field: each field stores (lamportTimestamp, clientId) of last write;
 *   a new write is accepted only if it has a higher timestamp (or same timestamp + higher clientId)
 * - OR-Set (Add-wins Observed-Remove Set) for array membership:
 *   each item tracks add-timestamp and remove-timestamp; item is present if addTs > removeTs
 */
public class CrdtState {

    private final AtomicLong lamportClock = new AtomicLong(0);

    // LWW Register: key = "section.field" or "section[itemId].field" -> (lamport, clientId)
    private final ConcurrentHashMap<String, FieldVersion> fieldVersions = new ConcurrentHashMap<>();

    // OR-Set: key = "section:itemId" -> ItemPresence (addTs/addClient, removeTs/removeClient)
    private final ConcurrentHashMap<String, ItemPresence> itemPresence = new ConcurrentHashMap<>();

    /**
     * Advance the server's Lamport clock upon receiving a client operation.
     * Returns the server-assigned Lamport timestamp for this operation.
     */
    public long tick(long clientLamport) {
        long current;
        long next;
        do {
            current = lamportClock.get();
            next = Math.max(current, clientLamport) + 1;
        } while (!lamportClock.compareAndSet(current, next));
        return next;
    }

    public long getCurrentClock() {
        return lamportClock.get();
    }

    /**
     * LWW check: returns true if this write should be accepted (is causally newer).
     * Key format: "personalInfo.fullName" or "workExperience[uuid].company"
     */
    public boolean shouldAcceptFieldWrite(String fieldKey, long lamport, String clientId) {
        FieldVersion existing = fieldVersions.get(fieldKey);
        if (existing == null) {
            fieldVersions.put(fieldKey, new FieldVersion(lamport, clientId));
            return true;
        }
        if (lamport > existing.lamport || (lamport == existing.lamport && clientId.compareTo(existing.clientId) > 0)) {
            fieldVersions.put(fieldKey, new FieldVersion(lamport, clientId));
            return true;
        }
        return false;
    }

    /**
     * OR-Set: record an add operation for an item. Returns true if item should be added/kept.
     */
    public boolean recordItemAdd(String section, String itemId, long lamport, String clientId) {
        String key = section + ":" + itemId;
        ItemPresence presence = itemPresence.computeIfAbsent(key, k -> new ItemPresence());
        presence.setAdd(lamport, clientId);
        return presence.isPresent();
    }

    /**
     * OR-Set: record a remove operation for an item. Returns true if item should actually be removed.
     * With add-wins semantics: remove only takes effect if removeTs > addTs.
     */
    public boolean recordItemRemove(String section, String itemId, long lamport, String clientId) {
        String key = section + ":" + itemId;
        ItemPresence presence = itemPresence.computeIfAbsent(key, k -> new ItemPresence());
        presence.setRemove(lamport, clientId);
        return !presence.isPresent();
    }

    /**
     * Check if an item is currently present in the OR-Set.
     */
    public boolean isItemPresent(String section, String itemId) {
        String key = section + ":" + itemId;
        ItemPresence presence = itemPresence.get(key);
        if (presence == null) return true; // no metadata = assume present (legacy item)
        return presence.isPresent();
    }

    /**
     * Get all items known to be removed (for cleanup).
     */
    public Set<String> getRemovedItemKeys() {
        Set<String> removed = ConcurrentHashMap.newKeySet();
        itemPresence.forEach((key, presence) -> {
            if (!presence.isPresent()) {
                removed.add(key);
            }
        });
        return removed;
    }

    /**
     * Build field key for LWW register lookup.
     */
    public static String fieldKey(String section, String field) {
        return section + "." + field;
    }

    public static String itemFieldKey(String section, String itemId, String field) {
        return section + "[" + itemId + "]." + field;
    }

    // --- Inner classes ---

    private static class FieldVersion {
        final long lamport;
        final String clientId;

        FieldVersion(long lamport, String clientId) {
            this.lamport = lamport;
            this.clientId = clientId;
        }
    }

    /**
     * OR-Set item presence: add-wins semantics.
     * Item is present if addLamport >= removeLamport (add wins ties).
     */
    private static class ItemPresence {
        private volatile long addLamport = 0;
        private volatile String addClientId = "";
        private volatile long removeLamport = 0;
        private volatile String removeClientId = "";

        synchronized void setAdd(long lamport, String clientId) {
            if (lamport > addLamport || (lamport == addLamport && clientId.compareTo(addClientId) > 0)) {
                this.addLamport = lamport;
                this.addClientId = clientId;
            }
        }

        synchronized void setRemove(long lamport, String clientId) {
            if (lamport > removeLamport || (lamport == removeLamport && clientId.compareTo(removeClientId) > 0)) {
                this.removeLamport = lamport;
                this.removeClientId = clientId;
            }
        }

        /**
         * Add-wins: item is present if addLamport >= removeLamport.
         * This ensures concurrent add+remove resolves to "keep the item" (no data loss).
         */
        synchronized boolean isPresent() {
            return addLamport >= removeLamport;
        }
    }
}
