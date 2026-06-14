package com.webresume.dto;

import com.webresume.dto.ws.OperationMessage;

import java.util.List;

public class SyncResponse {
    private List<String> accepted;
    private List<SyncOperationResult> rejected;
    private long serverLamport;
    private List<OperationMessage> missedOperations;
    private boolean fullStateRequired;

    public SyncResponse() {}

    public SyncResponse(List<String> accepted, List<SyncOperationResult> rejected,
                        long serverLamport, List<OperationMessage> missedOperations,
                        boolean fullStateRequired) {
        this.accepted = accepted;
        this.rejected = rejected;
        this.serverLamport = serverLamport;
        this.missedOperations = missedOperations;
        this.fullStateRequired = fullStateRequired;
    }

    public List<String> getAccepted() { return accepted; }
    public void setAccepted(List<String> accepted) { this.accepted = accepted; }
    public List<SyncOperationResult> getRejected() { return rejected; }
    public void setRejected(List<SyncOperationResult> rejected) { this.rejected = rejected; }
    public long getServerLamport() { return serverLamport; }
    public void setServerLamport(long serverLamport) { this.serverLamport = serverLamport; }
    public List<OperationMessage> getMissedOperations() { return missedOperations; }
    public void setMissedOperations(List<OperationMessage> missedOperations) { this.missedOperations = missedOperations; }
    public boolean isFullStateRequired() { return fullStateRequired; }
    public void setFullStateRequired(boolean fullStateRequired) { this.fullStateRequired = fullStateRequired; }
}
