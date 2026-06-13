package com.webresume.graph.dto;

import java.time.LocalDateTime;

public record GraphStatusResponse(
        boolean optedIn,
        boolean publicContributed,
        String syncStatus,
        LocalDateTime lastSyncAt,
        int nodeCount
) {}
