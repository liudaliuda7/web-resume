package com.webresume.graph.node;

import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;

@Node("Certification")
public class CertificationNode {
    @Id @GeneratedValue
    private Long id;

    private String name;
    private String issuer;

    public CertificationNode() {}

    public CertificationNode(String name, String issuer) {
        this.name = name;
        this.issuer = issuer;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIssuer() { return issuer; }
    public void setIssuer(String issuer) { this.issuer = issuer; }
}
