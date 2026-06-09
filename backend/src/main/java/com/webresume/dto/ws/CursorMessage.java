package com.webresume.dto.ws;

public class CursorMessage {
    private String section;
    private String itemId;
    private String field;
    private String userId;
    private String userName;
    private String color;

    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public String getItemId() { return itemId; }
    public void setItemId(String itemId) { this.itemId = itemId; }
    public String getField() { return field; }
    public void setField(String field) { this.field = field; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
}
