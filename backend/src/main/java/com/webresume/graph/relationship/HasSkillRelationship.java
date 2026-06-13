package com.webresume.graph.relationship;

import com.webresume.graph.node.SkillNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class HasSkillRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private SkillNode skill;

    private String proficiency;
    private String context;

    public HasSkillRelationship() {}

    public HasSkillRelationship(SkillNode skill, String proficiency, String context) {
        this.skill = skill;
        this.proficiency = proficiency;
        this.context = context;
    }

    public Long getId() { return id; }
    public SkillNode getSkill() { return skill; }
    public void setSkill(SkillNode skill) { this.skill = skill; }
    public String getProficiency() { return proficiency; }
    public void setProficiency(String proficiency) { this.proficiency = proficiency; }
    public String getContext() { return context; }
    public void setContext(String context) { this.context = context; }
}
