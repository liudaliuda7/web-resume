package com.webresume.service;

import com.webresume.dto.ws.PresenceMessage;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Component
public class CollaborationSessionManager {

    private static final String[] COLORS = {
        "#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6",
        "#EC4899", "#14B8A6", "#F97316", "#6366F1", "#84CC16"
    };

    private final ConcurrentHashMap<Long, Set<SessionUser>> activeSessions = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Set<Long>> userSessions = new ConcurrentHashMap<>();
    private final SimpMessagingTemplate messagingTemplate;

    public CollaborationSessionManager(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void join(Long resumeId, String email, String userName, String role) {
        String color = assignColor(resumeId);
        SessionUser sessionUser = new SessionUser(email, userName, role, color);

        activeSessions.computeIfAbsent(resumeId, k -> ConcurrentHashMap.newKeySet()).add(sessionUser);
        userSessions.computeIfAbsent(email, k -> ConcurrentHashMap.newKeySet()).add(resumeId);

        PresenceMessage presence = new PresenceMessage();
        presence.setType("JOIN");
        presence.setUserId(email);
        presence.setUserName(userName);
        presence.setEmail(email);
        presence.setRole(role);
        presence.setColor(color);
        presence.setActiveUsers(getActiveUserList(resumeId));

        messagingTemplate.convertAndSend("/topic/resume/" + resumeId + "/presence", presence);
    }

    public void leave(Long resumeId, String email) {
        Set<SessionUser> users = activeSessions.get(resumeId);
        if (users != null) {
            users.removeIf(u -> u.email.equals(email));
            if (users.isEmpty()) {
                activeSessions.remove(resumeId);
            }
        }

        Set<Long> sessions = userSessions.get(email);
        if (sessions != null) {
            sessions.remove(resumeId);
            if (sessions.isEmpty()) {
                userSessions.remove(email);
            }
        }

        PresenceMessage presence = new PresenceMessage();
        presence.setType("LEAVE");
        presence.setUserId(email);
        presence.setEmail(email);
        presence.setActiveUsers(getActiveUserList(resumeId));

        messagingTemplate.convertAndSend("/topic/resume/" + resumeId + "/presence", presence);
    }

    public void handleDisconnect(String email) {
        Set<Long> sessions = userSessions.remove(email);
        if (sessions != null) {
            for (Long resumeId : sessions) {
                leave(resumeId, email);
            }
        }
    }

    public Set<SessionUser> getActiveUsers(Long resumeId) {
        return activeSessions.getOrDefault(resumeId, Collections.emptySet());
    }

    public boolean isUserInSession(Long resumeId, String email) {
        Set<SessionUser> users = activeSessions.get(resumeId);
        return users != null && users.stream().anyMatch(u -> u.email.equals(email));
    }

    private List<PresenceMessage.SessionUser> getActiveUserList(Long resumeId) {
        return getActiveUsers(resumeId).stream()
            .map(u -> new PresenceMessage.SessionUser(u.email, u.userName, u.email, u.role, u.color))
            .collect(Collectors.toList());
    }

    private String assignColor(Long resumeId) {
        Set<SessionUser> users = activeSessions.getOrDefault(resumeId, Collections.emptySet());
        int index = users.size() % COLORS.length;
        return COLORS[index];
    }

    public static class SessionUser {
        public final String email;
        public final String userName;
        public final String role;
        public final String color;

        public SessionUser(String email, String userName, String role, String color) {
            this.email = email;
            this.userName = userName;
            this.role = role;
            this.color = color;
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (o == null || getClass() != o.getClass()) return false;
            SessionUser that = (SessionUser) o;
            return Objects.equals(email, that.email);
        }

        @Override
        public int hashCode() {
            return Objects.hash(email);
        }
    }
}
