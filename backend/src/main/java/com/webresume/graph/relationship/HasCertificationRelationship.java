package com.webresume.graph.relationship;

import com.webresume.graph.node.CertificationNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class HasCertificationRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private CertificationNode certification;

    private String date;

    public HasCertificationRelationship() {}

    public HasCertificationRelationship(CertificationNode certification, String date) {
        this.certification = certification;
        this.date = date;
    }

    public Long getId() { return id; }
    public CertificationNode getCertification() { return certification; }
    public void setCertification(CertificationNode certification) { this.certification = certification; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
}
