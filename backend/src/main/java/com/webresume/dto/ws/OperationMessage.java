package com.webresume.dto.ws;

public class OperationMessage {
    private String operationId;
    private OperationType type;
    private String section;
    private String itemId;
    private String field;
    private Object value;
    private String afterItemId;
    private Integer index;
    private long timestamp;
    private String userId;
    private String userName;
    private long lamportTimestamp;
    private String clientId;
    private String locale;

    public String getOperationId() { return operationId; }
    public void setOperationId(String operationId) { this.operationId = operationId; }
    public OperationType getType() { return type; }
    public void setType(OperationType type) { this.type = type; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public String getItemId() { return itemId; }
    public void setItemId(String itemId) { this.itemId = itemId; }
    public String getField() { return field; }
    public void setField(String field) { this.field = field; }
    public Object getValue() { return value; }
    public void setValue(Object value) { this.value = value; }
    public String getAfterItemId() { return afterItemId; }
    public void setAfterItemId(String afterItemId) { this.afterItemId = afterItemId; }
    public Integer getIndex() { return index; }
    public void setIndex(Integer index) { this.index = index; }
    public long getTimestamp() { return timestamp; }
    public void setTimestamp(long timestamp) { this.timestamp = timestamp; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public long getLamportTimestamp() { return lamportTimestamp; }
    public void setLamportTimestamp(long lamportTimestamp) { this.lamportTimestamp = lamportTimestamp; }
    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public String getLocale() { return locale; }
    public void setLocale(String locale) { this.locale = locale; }
}
