package com.webresume.graph.relationship;

import com.webresume.graph.node.SkillNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class SkillRelatedToRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private SkillNode relatedSkill;

    private Double strength;
    private String context;

    public SkillRelatedToRelationship() {}

    public SkillRelatedToRelationship(SkillNode relatedSkill, Double strength) {
        this.relatedSkill = relatedSkill;
        this.strength = strength;
    }

    public Long getId() { return id; }
    public SkillNode getRelatedSkill() { return relatedSkill; }
    public void setRelatedSkill(SkillNode relatedSkill) { this.relatedSkill = relatedSkill; }
    public Double getStrength() { return strength; }
    public void setStrength(Double strength) { this.strength = strength; }
    public String getContext() { return context; }
    public void setContext(String context) { this.context = context; }
}
