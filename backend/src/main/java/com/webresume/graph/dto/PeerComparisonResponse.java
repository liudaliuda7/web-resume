package com.webresume.graph.dto;

public record PeerComparisonResponse(PeerGroup peerGroup, Metrics metrics) {

    public record PeerGroup(String industry, int sampleSize) {}

    public record Metrics(
            MetricResult skillCount,
            MetricResult skillBreadth,
            MetricResult certificationCount
    ) {}

    public record MetricResult(int userValue, int percentile, int median) {}

    public static PeerComparisonResponse empty() {
        return new PeerComparisonResponse(
                new PeerGroup(null, 0),
                new Metrics(
                        new MetricResult(0, 0, 0),
                        new MetricResult(0, 0, 0),
                        new MetricResult(0, 0, 0)
                )
        );
    }
}
