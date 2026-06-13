package com.webresume.graph.service;

import com.webresume.graph.node.PersonNode;
import com.webresume.graph.repository.PersonNodeRepository;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class AnonymizationService {

    private final PersonNodeRepository personNodeRepository;
    private final Driver neo4jDriver;

    public AnonymizationService(PersonNodeRepository personNodeRepository, Driver neo4jDriver) {
        this.personNodeRepository = personNodeRepository;
        this.neo4jDriver = neo4jDriver;
    }

    public void contributeAnonymized(Long userId, String anonymousId) {
        try (Session session = neo4jDriver.session()) {
            session.run("""
                MATCH (p:Person {userId: $userId})-[:HAS_SKILL]->(s:Skill)
                MERGE (anon:Person {anonymousId: $anonId})
                SET anon.industry = p.industry, anon.yearsExperience = p.yearsExperience
                MERGE (anon)-[:HAS_SKILL]->(s)
            """, Map.of("userId", userId, "anonId", anonymousId));

            session.run("""
                MATCH (p:Person {userId: $userId})-[:HELD_POSITION]->(pos:Position)
                MATCH (anon:Person {anonymousId: $anonId})
                MERGE (anon)-[:HELD_POSITION]->(pos)
            """, Map.of("userId", userId, "anonId", anonymousId));

            session.run("""
                MATCH (p:Person {userId: $userId})-[:WORKED_AT]->(c:Company)
                MATCH (anon:Person {anonymousId: $anonId})
                MERGE (anon)-[:WORKED_AT]->(c)
            """, Map.of("userId", userId, "anonId", anonymousId));
        }
    }

    public void withdrawContribution(String anonymousId) {
        personNodeRepository.deleteByAnonymousIdWithRelationships(anonymousId);
    }
}
