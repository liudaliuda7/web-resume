package com.webresume.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.webresume.dto.SyncOperationResult;
import com.webresume.dto.SyncRequest;
import com.webresume.dto.SyncResponse;
import com.webresume.dto.ws.OperationMessage;
import com.webresume.entity.OperationLog;
import com.webresume.repository.OperationLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class SyncService {

    private static final int MAX_MISSED_OPS = 500;

    private final OperationApplicator operationApplicator;
    private final ResumeStateCache stateCache;
    private final OperationLogRepository operationLogRepository;
    private final ObjectMapper objectMapper;

    public SyncService(OperationApplicator operationApplicator,
                       ResumeStateCache stateCache,
                       OperationLogRepository operationLogRepository,
                       ObjectMapper objectMapper) {
        this.operationApplicator = operationApplicator;
        this.stateCache = stateCache;
        this.operationLogRepository = operationLogRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public SyncResponse processSync(Long resumeId, SyncRequest request, String userEmail) {
        String currentData = stateCache.getState(resumeId);

        List<String> accepted = new ArrayList<>();
        List<SyncOperationResult> rejected = new ArrayList<>();

        for (OperationMessage op : request.getOperations()) {
            if (operationLogRepository.existsByOperationId(op.getOperationId())) {
                accepted.add(op.getOperationId());
                continue;
            }

            op.setUserId(userEmail);

            OperationApplicator.ApplyResult result = operationApplicator.apply(resumeId, currentData, op);

            if (result.isApplied()) {
                currentData = result.getData();
                accepted.add(op.getOperationId());
                operationLogRepository.save(toEntity(resumeId, op, userEmail));
            } else {
                rejected.add(new SyncOperationResult(
                        op.getOperationId(), "stale_write", result.getServerLamport()));
            }
        }

        stateCache.updateState(resumeId, currentData);

        long missedCount = operationLogRepository.countByResumeIdAndLamportTimestampGreaterThanAndClientIdNot(
                resumeId, request.getLastSyncedLamport(), request.getClientId());

        boolean fullStateRequired = missedCount > MAX_MISSED_OPS;
        List<OperationMessage> missedOperations = null;

        if (!fullStateRequired && missedCount > 0) {
            List<OperationLog> missedLogs = operationLogRepository
                    .findByResumeIdAndLamportTimestampGreaterThanAndClientIdNotOrderByLamportTimestampAsc(
                            resumeId, request.getLastSyncedLamport(), request.getClientId());
            missedOperations = missedLogs.stream().map(this::toMessage).toList();
        }

        CrdtState crdt = operationApplicator.getCrdtState(resumeId);
        long serverLamport = crdt.getCurrentClock();

        return new SyncResponse(accepted, rejected, serverLamport, missedOperations, fullStateRequired);
    }

    private OperationLog toEntity(Long resumeId, OperationMessage op, String userId) {
        OperationLog log = new OperationLog();
        log.setOperationId(op.getOperationId());
        log.setResumeId(resumeId);
        log.setType(op.getType().name());
        log.setSection(op.getSection());
        log.setItemId(op.getItemId());
        log.setField(op.getField());
        log.setAfterItemId(op.getAfterItemId());
        log.setIndexVal(op.getIndex());
        log.setLocale(op.getLocale());
        log.setTimestamp(op.getTimestamp());
        log.setLamportTimestamp(op.getLamportTimestamp());
        log.setClientId(op.getClientId());
        log.setUserId(userId);

        if (op.getValue() != null) {
            try {
                log.setValueJson(objectMapper.writeValueAsString(op.getValue()));
            } catch (JsonProcessingException e) {
                log.setValueJson(op.getValue().toString());
            }
        }

        return log;
    }

    private OperationMessage toMessage(OperationLog log) {
        OperationMessage msg = new OperationMessage();
        msg.setOperationId(log.getOperationId());
        msg.setType(com.webresume.dto.ws.OperationType.valueOf(log.getType()));
        msg.setSection(log.getSection());
        msg.setItemId(log.getItemId());
        msg.setField(log.getField());
        msg.setAfterItemId(log.getAfterItemId());
        msg.setIndex(log.getIndexVal());
        msg.setLocale(log.getLocale());
        msg.setTimestamp(log.getTimestamp());
        msg.setLamportTimestamp(log.getLamportTimestamp());
        msg.setClientId(log.getClientId());
        msg.setUserId(log.getUserId());

        if (log.getValueJson() != null) {
            try {
                msg.setValue(objectMapper.readValue(log.getValueJson(), Object.class));
            } catch (JsonProcessingException e) {
                msg.setValue(log.getValueJson());
            }
        }

        return msg;
    }
}
