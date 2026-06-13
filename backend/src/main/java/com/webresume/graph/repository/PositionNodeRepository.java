package com.webresume.graph.repository;

import com.webresume.graph.node.PositionNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;

import java.util.List;
import java.util.Optional;

public interface PositionNodeRepository extends Neo4jRepository<PositionNode, Long> {
    Optional<PositionNode> findByTitle(String title);

    @Query("""
        MATCH path = shortestPath(
            (start:Position {title: $fromTitle})-[:NEXT_POSITION*..5]->(end:Position {title: $toTitle})
        )
        UNWIND nodes(path) AS pos
        RETURN pos.title AS title, pos.level AS level
    """)
    List<PositionPathProjection> findShortestCareerPath(String fromTitle, String toTitle);

    @Query("""
        MATCH (p:Position {title: $title})-[r:NEXT_POSITION]->(next:Position)
        RETURN next.title AS title, next.level AS level, r.frequency AS frequency, r.avgTransitionYears AS avgYears
        ORDER BY r.frequency DESC LIMIT 10
    """)
    List<TransitionProjection> findCommonTransitions(String title);

    interface PositionPathProjection {
        String getTitle();
        String getLevel();
    }

    interface TransitionProjection {
        String getTitle();
        String getLevel();
        Integer getFrequency();
        Double getAvgYears();
    }
}
