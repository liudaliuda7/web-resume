package com.webresume.graph.repository;

import com.webresume.graph.node.CompanyNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;

import java.util.Optional;

public interface CompanyNodeRepository extends Neo4jRepository<CompanyNode, Long> {
    Optional<CompanyNode> findByName(String name);
}
