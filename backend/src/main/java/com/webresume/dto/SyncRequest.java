package com.webresume.dto;

import com.webresume.dto.ws.OperationMessage;

import java.util.List;

public class SyncRequest {
    private String clientId;
    private long lastSyncedLamport;
    private List<OperationMessage> operations;

    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public long getLastSyncedLamport() { return lastSyncedLamport; }
    public void setLastSyncedLamport(long lastSyncedLamport) { this.lastSyncedLamport = lastSyncedLamport; }
    public List<OperationMessage> getOperations() { return operations; }
    public void setOperations(List<OperationMessage> operations) { this.operations = operations; }
}
