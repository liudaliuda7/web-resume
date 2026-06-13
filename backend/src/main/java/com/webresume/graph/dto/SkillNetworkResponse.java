package com.webresume.graph.dto;

import java.util.List;

public record SkillNetworkResponse(List<Node> nodes, List<Edge> edges) {
    public record Node(String id, String name, String category) {}
    public record Edge(String source, String target, Double strength) {}
}
