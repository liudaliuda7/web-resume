package com.webresume.graph.service;

import com.webresume.graph.dto.SkillGapResponse;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.neo4j.driver.Result;
import org.neo4j.driver.Record;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class SkillGapService {

    private final Driver neo4jDriver;

    public SkillGapService(Driver neo4jDriver) {
        this.neo4jDriver = neo4jDriver;
    }

    public SkillGapResponse analyzeSkillGaps(Long userId, String targetPosition) {
        List<SkillGapResponse.MissingSkill> missingSkills = new ArrayList<>();
        List<String> existingRelevant = new ArrayList<>();

        try (Session session = neo4jDriver.session()) {
            Result result = session.run("""
                MATCH (me:Person {userId: $userId})-[:HAS_SKILL]->(mySkill:Skill)
                WITH me, collect(mySkill.name) AS mySkills
                MATCH (peer:Person)-[:HELD_POSITION]->(:Position {title: $targetPosition})
                WHERE peer <> me
                MATCH (peer)-[:HAS_SKILL]->(peerSkill:Skill)
                WHERE NOT peerSkill.name IN mySkills
                RETURN peerSkill.name AS skillName, peerSkill.category AS category,
                       count(DISTINCT peer) AS frequency
                ORDER BY frequency DESC
                LIMIT 15
            """, Map.of("userId", userId, "targetPosition", targetPosition.toLowerCase()));

            while (result.hasNext()) {
                Record record = result.next();
                missingSkills.add(new SkillGapResponse.MissingSkill(
                        record.get("skillName").asString(),
                        record.get("category").asString(null),
                        record.get("frequency").asInt()
                ));
            }

            Result existingResult = session.run("""
                MATCH (me:Person {userId: $userId})-[:HAS_SKILL]->(s:Skill)
                MATCH (:Position {title: $targetPosition})<-[:HELD_POSITION]-(:Person)-[:HAS_SKILL]->(s)
                RETURN DISTINCT s.name AS skillName
            """, Map.of("userId", userId, "targetPosition", targetPosition.toLowerCase()));

            while (existingResult.hasNext()) {
                existingRelevant.add(existingResult.next().get("skillName").asString());
            }
        }

        return new SkillGapResponse(targetPosition, missingSkills, existingRelevant);
    }
}
