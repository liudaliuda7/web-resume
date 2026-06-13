package com.webresume.graph.relationship;

import com.webresume.graph.node.ProjectNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class WorkedOnRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private ProjectNode project;

    private String role;

    public WorkedOnRelationship() {}

    public WorkedOnRelationship(ProjectNode project, String role) {
        this.project = project;
        this.role = role;
    }

    public Long getId() { return id; }
    public ProjectNode getProject() { return project; }
    public void setProject(ProjectNode project) { this.project = project; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
