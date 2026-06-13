package com.webresume.graph.repository;

import com.webresume.graph.node.ProjectNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;

import java.util.Optional;

public interface ProjectNodeRepository extends Neo4jRepository<ProjectNode, Long> {
    Optional<ProjectNode> findByName(String name);
}
