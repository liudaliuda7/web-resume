package com.webresume.dto.ws;

import java.util.List;

public class PresenceMessage {
    private String type; // JOIN, LEAVE, CURSOR
    private String userId;
    private String userName;
    private String email;
    private String role;
    private String color;
    private CursorMessage cursor;
    private List<SessionUser> activeUsers;

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public CursorMessage getCursor() { return cursor; }
    public void setCursor(CursorMessage cursor) { this.cursor = cursor; }
    public List<SessionUser> getActiveUsers() { return activeUsers; }
    public void setActiveUsers(List<SessionUser> activeUsers) { this.activeUsers = activeUsers; }

    public static class SessionUser {
        private String userId;
        private String userName;
        private String email;
        private String role;
        private String color;

        public SessionUser() {}

        public SessionUser(String userId, String userName, String email, String role, String color) {
            this.userId = userId;
            this.userName = userName;
            this.email = email;
            this.role = role;
            this.color = color;
        }

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUserName() { return userName; }
        public void setUserName(String userName) { this.userName = userName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
    }
}
