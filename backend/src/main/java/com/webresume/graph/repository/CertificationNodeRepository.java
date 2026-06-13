package com.webresume.graph.repository;

import com.webresume.graph.node.CertificationNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;

import java.util.Optional;

public interface CertificationNodeRepository extends Neo4jRepository<CertificationNode, Long> {
    Optional<CertificationNode> findByNameAndIssuer(String name, String issuer);
}
