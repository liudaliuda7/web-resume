package com.webresume.graph.service;

import com.webresume.graph.dto.SkillNetworkResponse;
import com.webresume.graph.node.SkillNode;
import com.webresume.graph.repository.SkillNodeRepository;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class SkillNetworkService {

    private final SkillNodeRepository skillNodeRepository;

    public SkillNetworkService(SkillNodeRepository skillNodeRepository) {
        this.skillNodeRepository = skillNodeRepository;
    }

    public SkillNetworkResponse getSkillNetwork(Long userId) {
        List<SkillNode> skills = skillNodeRepository.findSkillsByUserId(userId);
        List<SkillNodeRepository.SkillRelationProjection> relations =
                skillNodeRepository.findSkillRelationsForUser(userId);

        List<SkillNetworkResponse.Node> nodes = skills.stream()
                .map(s -> new SkillNetworkResponse.Node(
                        s.getId().toString(), s.getName(), s.getCategory()))
                .collect(Collectors.toList());

        List<SkillNetworkResponse.Edge> edges = relations.stream()
                .map(r -> new SkillNetworkResponse.Edge(r.getSource(), r.getTarget(), r.getStrength()))
                .collect(Collectors.toList());

        return new SkillNetworkResponse(nodes, edges);
    }
}
