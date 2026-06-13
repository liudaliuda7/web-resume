package com.webresume.graph.relationship;

import com.webresume.graph.node.PositionNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class HeldPositionRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private PositionNode position;

    private String company;
    private String startDate;
    private String endDate;

    public HeldPositionRelationship() {}

    public HeldPositionRelationship(PositionNode position, String company, String startDate, String endDate) {
        this.position = position;
        this.company = company;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public Long getId() { return id; }
    public PositionNode getPosition() { return position; }
    public void setPosition(PositionNode position) { this.position = position; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }
    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }
}
