package com.webresume.controller;

import com.webresume.dto.ws.CursorMessage;
import com.webresume.dto.ws.OperationMessage;
import com.webresume.dto.ws.PresenceMessage;
import com.webresume.entity.User;
import com.webresume.repository.UserRepository;
import com.webresume.service.*;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
public class ResumeWebSocketController {

    private final CollaborationSessionManager sessionManager;
    private final ResumePermissionService permissionService;
    private final OperationApplicator operationApplicator;
    private final ResumeStateCache stateCache;
    private final VersionService versionService;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public ResumeWebSocketController(CollaborationSessionManager sessionManager,
                                     ResumePermissionService permissionService,
                                     OperationApplicator operationApplicator,
                                     ResumeStateCache stateCache,
                                     VersionService versionService,
                                     UserRepository userRepository,
                                     SimpMessagingTemplate messagingTemplate) {
        this.sessionManager = sessionManager;
        this.permissionService = permissionService;
        this.operationApplicator = operationApplicator;
        this.stateCache = stateCache;
        this.versionService = versionService;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/resume/{id}/join")
    public void joinSession(@DestinationVariable Long id,
                           SimpMessageHeaderAccessor headerAccessor) {
        Principal principal = headerAccessor.getUser();
        if (principal == null) return;
        String email = principal.getName();

        if (!permissionService.canView(id, email)) {
            messagingTemplate.convertAndSendToUser(email, "/queue/errors",
                Map.of("error", "Access denied"));
            return;
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return;

        String role = permissionService.getUserRole(id, email);
        sessionManager.join(id, email, user.getName(), role);

        String state = stateCache.getState(id);
        CrdtState crdt = operationApplicator.getCrdtState(id);
        messagingTemplate.convertAndSendToUser(email, "/queue/state",
            Map.of("resumeId", id, "data", state, "role", role,
                   "serverLamport", crdt.getCurrentClock()));
    }

    @MessageMapping("/resume/{id}/leave")
    public void leaveSession(@DestinationVariable Long id,
                            SimpMessageHeaderAccessor headerAccessor) {
        Principal principal = headerAccessor.getUser();
        if (principal == null) return;

        sessionManager.leave(id, principal.getName());

        if (sessionManager.getActiveUsers(id).isEmpty()) {
            stateCache.evict(id);
            operationApplicator.removeCrdtState(id);
        }
    }

    @MessageMapping("/resume/{id}/operation")
    public void handleOperation(@DestinationVariable Long id,
                               OperationMessage operation,
                               SimpMessageHeaderAccessor headerAccessor) {
        Principal principal = headerAccessor.getUser();
        if (principal == null) return;
        String email = principal.getName();

        if (!permissionService.canEdit(id, email)) {
            messagingTemplate.convertAndSendToUser(email, "/queue/errors",
                Map.of("error", "You do not have edit permission"));
            return;
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return;

        operation.setUserId(email);
        operation.setUserName(user.getName());
        if (operation.getClientId() == null || operation.getClientId().isEmpty()) {
            operation.setClientId(email);
        }

        String currentData = stateCache.getCurrentData(id);
        OperationApplicator.ApplyResult result = operationApplicator.apply(id, currentData, operation);

        if (result.isApplied()) {
            stateCache.updateState(id, result.getData());
            // Broadcast to all clients including the server-assigned Lamport timestamp
            messagingTemplate.convertAndSend("/topic/resume/" + id + "/operations", operation);
        } else {
            // Operation rejected (stale write). Notify only the sender so they can sync.
            messagingTemplate.convertAndSendToUser(email, "/queue/errors",
                Map.of("type", "OPERATION_REJECTED",
                       "operationId", operation.getOperationId(),
                       "reason", "Stale write: a newer update exists for this field",
                       "serverLamport", result.getServerLamport()));
        }
    }

    @MessageMapping("/resume/{id}/cursor")
    public void handleCursor(@DestinationVariable Long id,
                            CursorMessage cursor,
                            SimpMessageHeaderAccessor headerAccessor) {
        Principal principal = headerAccessor.getUser();
        if (principal == null) return;
        String email = principal.getName();

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return;

        cursor.setUserId(email);
        cursor.setUserName(user.getName());

        PresenceMessage presence = new PresenceMessage();
        presence.setType("CURSOR");
        presence.setUserId(email);
        presence.setUserName(user.getName());
        presence.setEmail(email);
        presence.setCursor(cursor);

        messagingTemplate.convertAndSend("/topic/resume/" + id + "/presence", presence);
    }

    @MessageMapping("/resume/{id}/save")
    public void handleSave(@DestinationVariable Long id,
                          SimpMessageHeaderAccessor headerAccessor) {
        Principal principal = headerAccessor.getUser();
        if (principal == null) return;
        String email = principal.getName();

        if (!permissionService.canEdit(id, email)) {
            messagingTemplate.convertAndSendToUser(email, "/queue/errors",
                Map.of("error", "You do not have edit permission"));
            return;
        }

        stateCache.flushNow(id);
        versionService.createVersion(id, email, null);

        messagingTemplate.convertAndSend("/topic/resume/" + id + "/saved",
            Map.of("savedBy", email, "timestamp", System.currentTimeMillis()));
    }
}
