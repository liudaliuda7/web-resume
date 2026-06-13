package com.webresume.graph.service;

import com.webresume.graph.dto.PeerComparisonResponse;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.neo4j.driver.Result;
import org.neo4j.driver.Record;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class PeerComparisonService {

    private final Driver neo4jDriver;

    public PeerComparisonService(Driver neo4jDriver) {
        this.neo4jDriver = neo4jDriver;
    }

    public PeerComparisonResponse comparePeers(Long userId) {
        try (Session session = neo4jDriver.session()) {
            Result meResult = session.run("""
                MATCH (me:Person {userId: $userId})
                OPTIONAL MATCH (me)-[:HAS_SKILL]->(s:Skill)
                OPTIONAL MATCH (me)-[:HAS_CERTIFICATION]->(c:Certification)
                OPTIONAL MATCH (me)-[:HELD_POSITION]->(pos:Position)
                RETURN me.industry AS industry,
                       count(DISTINCT s) AS skillCount,
                       count(DISTINCT c) AS certCount,
                       collect(DISTINCT s.category) AS categories,
                       collect(DISTINCT pos.level) AS levels
            """, Map.of("userId", userId));

            if (!meResult.hasNext()) {
                return PeerComparisonResponse.empty();
            }

            Record me = meResult.next();
            String industry = me.get("industry").asString(null);
            int mySkillCount = me.get("skillCount").asInt();
            int myCertCount = me.get("certCount").asInt();
            int myBreadth = me.get("categories").asList(v -> v.asString()).size();

            Result peersResult = session.run("""
                MATCH (peer:Person)
                WHERE peer.userId <> $userId
                OPTIONAL MATCH (peer)-[:HAS_SKILL]->(s:Skill)
                OPTIONAL MATCH (peer)-[:HAS_CERTIFICATION]->(c:Certification)
                WITH peer, count(DISTINCT s) AS skillCount,
                     count(DISTINCT c) AS certCount,
                     size(collect(DISTINCT s.category)) AS breadth
                RETURN skillCount, certCount, breadth
            """, Map.of("userId", userId));

            List<Integer> peerSkillCounts = new ArrayList<>();
            List<Integer> peerCertCounts = new ArrayList<>();
            List<Integer> peerBreadths = new ArrayList<>();

            while (peersResult.hasNext()) {
                Record peer = peersResult.next();
                peerSkillCounts.add(peer.get("skillCount").asInt());
                peerCertCounts.add(peer.get("certCount").asInt());
                peerBreadths.add(peer.get("breadth").asInt());
            }

            int sampleSize = peerSkillCounts.size();

            return new PeerComparisonResponse(
                    new PeerComparisonResponse.PeerGroup(industry, sampleSize),
                    new PeerComparisonResponse.Metrics(
                            buildMetric(mySkillCount, peerSkillCounts),
                            buildMetric(myBreadth, peerBreadths),
                            buildMetric(myCertCount, peerCertCounts)
                    )
            );
        }
    }

    private PeerComparisonResponse.MetricResult buildMetric(int userValue, List<Integer> peerValues) {
        if (peerValues.isEmpty()) {
            return new PeerComparisonResponse.MetricResult(userValue, 50, userValue);
        }
        Collections.sort(peerValues);
        int belowCount = 0;
        for (int v : peerValues) {
            if (v < userValue) belowCount++;
        }
        int percentile = (int) ((belowCount * 100.0) / peerValues.size());
        int median = peerValues.get(peerValues.size() / 2);
        return new PeerComparisonResponse.MetricResult(userValue, percentile, median);
    }
}
