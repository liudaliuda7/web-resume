package com.webresume.config;

import com.webresume.service.CollaborationSessionManager;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;

@Component
public class WebSocketEventListener {

    private final CollaborationSessionManager sessionManager;

    public WebSocketEventListener(CollaborationSessionManager sessionManager) {
        this.sessionManager = sessionManager;
    }

    @EventListener
    public void handleSessionDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        if (principal != null) {
            sessionManager.handleDisconnect(principal.getName());
        }
    }
}
