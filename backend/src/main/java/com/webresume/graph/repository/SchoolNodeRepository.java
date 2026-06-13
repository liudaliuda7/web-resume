package com.webresume.graph.repository;

import com.webresume.graph.node.SchoolNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;

import java.util.Optional;

public interface SchoolNodeRepository extends Neo4jRepository<SchoolNode, Long> {
    Optional<SchoolNode> findByName(String name);
}
