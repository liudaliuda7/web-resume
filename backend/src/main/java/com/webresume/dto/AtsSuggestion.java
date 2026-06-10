package com.webresume.dto;

public class AtsSuggestion {
    private String id;
    private String targetType;
    private String targetId;
    private String field;
    private String originalText;
    private String suggestedText;
    private String reason;

    public AtsSuggestion() {}

    public AtsSuggestion(String id, String targetType, String targetId, String field,
                         String originalText, String suggestedText, String reason) {
        this.id = id;
        this.targetType = targetType;
        this.targetId = targetId;
        this.field = field;
        this.originalText = originalText;
        this.suggestedText = suggestedText;
        this.reason = reason;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }

    public String getTargetId() { return targetId; }
    public void setTargetId(String targetId) { this.targetId = targetId; }

    public String getField() { return field; }
    public void setField(String field) { this.field = field; }

    public String getOriginalText() { return originalText; }
    public void setOriginalText(String originalText) { this.originalText = originalText; }

    public String getSuggestedText() { return suggestedText; }
    public void setSuggestedText(String suggestedText) { this.suggestedText = suggestedText; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
