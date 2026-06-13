package com.webresume.graph.controller;

import com.webresume.entity.User;
import com.webresume.graph.config.GraphProperties;
import com.webresume.graph.dto.*;
import com.webresume.graph.service.*;
import com.webresume.repository.UserRepository;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/graph")
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class GraphController {

    private final GraphSyncService graphSyncService;
    private final SkillNetworkService skillNetworkService;
    private final CareerPathService careerPathService;
    private final SkillGapService skillGapService;
    private final PeerComparisonService peerComparisonService;
    private final AnonymizationService anonymizationService;
    private final UserRepository userRepository;
    private final GraphProperties graphProperties;

    public GraphController(
            GraphSyncService graphSyncService,
            SkillNetworkService skillNetworkService,
            CareerPathService careerPathService,
            SkillGapService skillGapService,
            PeerComparisonService peerComparisonService,
            AnonymizationService anonymizationService,
            UserRepository userRepository,
            GraphProperties graphProperties) {
        this.graphSyncService = graphSyncService;
        this.skillNetworkService = skillNetworkService;
        this.careerPathService = careerPathService;
        this.skillGapService = skillGapService;
        this.peerComparisonService = peerComparisonService;
        this.anonymizationService = anonymizationService;
        this.userRepository = userRepository;
        this.graphProperties = graphProperties;
    }

    @PostMapping("/opt-in")
    public ResponseEntity<?> optIn(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        user.setGraphOptIn(true);
        if (user.getAnonymousGraphId() == null) {
            user.setAnonymousGraphId(UUID.randomUUID().toString());
        }
        userRepository.save(user);

        if (!user.getResumes().isEmpty()) {
            graphSyncService.syncResumeToGraph(user.getResumes().get(0).getId(), user.getId());
        }

        return ResponseEntity.ok(Map.of("status", "syncing"));
    }

    @DeleteMapping("/opt-in")
    public ResponseEntity<?> optOut(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        user.setGraphOptIn(false);
        user.setPublicGraphContributed(false);
        userRepository.save(user);
        graphSyncService.deleteUserGraph(user.getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/status")
    public ResponseEntity<GraphStatusResponse> getStatus(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        String syncStatus = user.getGraphOptIn() ? (user.getLastGraphSyncAt() != null ? "synced" : "pending") : "disabled";
        return ResponseEntity.ok(new GraphStatusResponse(
                Boolean.TRUE.equals(user.getGraphOptIn()),
                Boolean.TRUE.equals(user.getPublicGraphContributed()),
                syncStatus,
                user.getLastGraphSyncAt(),
                0
        ));
    }

    @PostMapping("/sync")
    public ResponseEntity<?> triggerSync(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        if (!Boolean.TRUE.equals(user.getGraphOptIn())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Graph not enabled"));
        }
        if (!user.getResumes().isEmpty()) {
            graphSyncService.syncResumeToGraph(user.getResumes().get(0).getId(), user.getId());
        }
        return ResponseEntity.ok(Map.of("status", "syncing"));
    }

    @GetMapping("/insights/skill-network")
    public ResponseEntity<SkillNetworkResponse> getSkillNetwork(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(skillNetworkService.getSkillNetwork(user.getId()));
    }

    @GetMapping("/insights/career-path")
    public ResponseEntity<CareerPathResponse> getCareerPath(
            @RequestParam String from,
            @RequestParam String to) {
        return ResponseEntity.ok(careerPathService.findCareerPath(from, to));
    }

    @GetMapping("/insights/career-transitions")
    public ResponseEntity<List<CareerPathResponse.Transition>> getTransitions(
            @RequestParam String position) {
        return ResponseEntity.ok(careerPathService.getCommonTransitions(position));
    }

    @GetMapping("/insights/skill-gaps")
    public ResponseEntity<SkillGapResponse> getSkillGaps(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam String target) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(skillGapService.analyzeSkillGaps(user.getId(), target));
    }

    @GetMapping("/insights/peer-comparison")
    public ResponseEntity<PeerComparisonResponse> getPeerComparison(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(peerComparisonService.comparePeers(user.getId()));
    }

    @PostMapping("/public/contribute")
    public ResponseEntity<?> contributeToPublicGraph(@AuthenticationPrincipal UserDetails userDetails) {
        if (!graphProperties.isPublicGraphEnabled()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Public graph not available"));
        }
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        if (!Boolean.TRUE.equals(user.getGraphOptIn())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Must opt-in to graph first"));
        }
        anonymizationService.contributeAnonymized(user.getId(), user.getAnonymousGraphId());
        user.setPublicGraphContributed(true);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("status", "contributed"));
    }

    @DeleteMapping("/public/contribution")
    public ResponseEntity<?> withdrawContribution(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        if (user.getAnonymousGraphId() != null) {
            anonymizationService.withdrawContribution(user.getAnonymousGraphId());
        }
        user.setPublicGraphContributed(false);
        userRepository.save(user);
        return ResponseEntity.noContent().build();
    }
}
