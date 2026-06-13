package com.webresume.graph.dto;

import java.util.List;

public record CareerPathResponse(List<PathPosition> positions) {
    public record PathPosition(String title, String level) {}
    public record Transition(String title, String level, Integer frequency, Double avgYears) {}
}
