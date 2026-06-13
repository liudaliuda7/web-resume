package com.webresume.graph.relationship;

import com.webresume.graph.node.SchoolNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class StudiedAtRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private SchoolNode school;

    private String degree;
    private String field;
    private String startDate;
    private String endDate;

    public StudiedAtRelationship() {}

    public StudiedAtRelationship(SchoolNode school, String degree, String field, String startDate, String endDate) {
        this.school = school;
        this.degree = degree;
        this.field = field;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public Long getId() { return id; }
    public SchoolNode getSchool() { return school; }
    public void setSchool(SchoolNode school) { this.school = school; }
    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }
    public String getField() { return field; }
    public void setField(String field) { this.field = field; }
    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }
    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }
}
