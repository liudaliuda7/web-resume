package com.webresume.repository;

import com.webresume.entity.OperationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OperationLogRepository extends JpaRepository<OperationLog, Long> {

    boolean existsByOperationId(String operationId);

    List<OperationLog> findByResumeIdAndLamportTimestampGreaterThanAndClientIdNotOrderByLamportTimestampAsc(
            Long resumeId, long lamportTimestamp, String clientId);

    long countByResumeIdAndLamportTimestampGreaterThanAndClientIdNot(
            Long resumeId, long lamportTimestamp, String clientId);
}
