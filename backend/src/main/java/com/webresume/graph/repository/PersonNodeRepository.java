package com.webresume.graph.repository;

import com.webresume.graph.node.PersonNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;

import java.util.Optional;

public interface PersonNodeRepository extends Neo4jRepository<PersonNode, Long> {
    Optional<PersonNode> findByUserId(Long userId);

    Optional<PersonNode> findByAnonymousId(String anonymousId);

    void deleteByUserId(Long userId);

    @Query("MATCH (p:Person {userId: $userId})-[r]-() DELETE r, p")
    void deletePersonAndRelationships(Long userId);

    @Query("MATCH (p:Person {anonymousId: $anonymousId})-[r]-() DELETE r, p")
    void deleteByAnonymousIdWithRelationships(String anonymousId);
}
