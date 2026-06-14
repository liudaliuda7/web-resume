package com.webresume.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "operation_log", indexes = {
    @Index(name = "idx_op_log_resume_lamport", columnList = "resumeId, lamportTimestamp"),
    @Index(name = "idx_op_log_operation_id", columnList = "operationId", unique = true)
})
public class OperationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 36)
    private String operationId;

    @Column(nullable = false)
    private Long resumeId;

    @Column(nullable = false, length = 32)
    private String type;

    private String section;
    private String itemId;
    private String field;

    @Column(columnDefinition = "TEXT")
    private String valueJson;

    private String afterItemId;
    private Integer indexVal;
    private String locale;

    @Column(nullable = false)
    private long timestamp;

    @Column(nullable = false)
    private long lamportTimestamp;

    @Column(nullable = false)
    private String clientId;

    private String userId;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getOperationId() { return operationId; }
    public void setOperationId(String operationId) { this.operationId = operationId; }
    public Long getResumeId() { return resumeId; }
    public void setResumeId(Long resumeId) { this.resumeId = resumeId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public String getItemId() { return itemId; }
    public void setItemId(String itemId) { this.itemId = itemId; }
    public String getField() { return field; }
    public void setField(String field) { this.field = field; }
    public String getValueJson() { return valueJson; }
    public void setValueJson(String valueJson) { this.valueJson = valueJson; }
    public String getAfterItemId() { return afterItemId; }
    public void setAfterItemId(String afterItemId) { this.afterItemId = afterItemId; }
    public Integer getIndexVal() { return indexVal; }
    public void setIndexVal(Integer indexVal) { this.indexVal = indexVal; }
    public String getLocale() { return locale; }
    public void setLocale(String locale) { this.locale = locale; }
    public long getTimestamp() { return timestamp; }
    public void setTimestamp(long timestamp) { this.timestamp = timestamp; }
    public long getLamportTimestamp() { return lamportTimestamp; }
    public void setLamportTimestamp(long lamportTimestamp) { this.lamportTimestamp = lamportTimestamp; }
    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
