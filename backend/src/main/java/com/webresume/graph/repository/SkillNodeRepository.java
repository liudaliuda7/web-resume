package com.webresume.graph.repository;

import com.webresume.graph.node.SkillNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;

import java.util.List;
import java.util.Optional;

public interface SkillNodeRepository extends Neo4jRepository<SkillNode, Long> {
    Optional<SkillNode> findByNameAndCategory(String name, String category);

    Optional<SkillNode> findByName(String name);

    @Query("MATCH (p:Person {userId: $userId})-[:HAS_SKILL]->(s:Skill) RETURN s")
    List<SkillNode> findSkillsByUserId(Long userId);

    @Query("""
        MATCH (p:Person {userId: $userId})-[:HAS_SKILL]->(s1:Skill)
        MATCH (s1)-[r:SKILL_RELATED_TO]-(s2:Skill)
        WHERE (p)-[:HAS_SKILL]->(s2)
        RETURN DISTINCT s1.name AS source, s2.name AS target, r.strength AS strength
    """)
    List<SkillRelationProjection> findSkillRelationsForUser(Long userId);

    interface SkillRelationProjection {
        String getSource();
        String getTarget();
        Double getStrength();
    }
}
