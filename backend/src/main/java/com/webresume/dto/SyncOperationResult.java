package com.webresume.dto;

public class SyncOperationResult {
    private String operationId;
    private String reason;
    private long serverLamport;

    public SyncOperationResult() {}

    public SyncOperationResult(String operationId, String reason, long serverLamport) {
        this.operationId = operationId;
        this.reason = reason;
        this.serverLamport = serverLamport;
    }

    public String getOperationId() { return operationId; }
    public void setOperationId(String operationId) { this.operationId = operationId; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public long getServerLamport() { return serverLamport; }
    public void setServerLamport(long serverLamport) { this.serverLamport = serverLamport; }
}
