package com.webresume.graph.node;

import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

import com.webresume.graph.relationship.*;

import java.util.ArrayList;
import java.util.List;

@Node("Person")
public class PersonNode {
    @Id @GeneratedValue
    private Long id;

    private Long userId;
    private String anonymousId;
    private String industry;
    private Integer yearsExperience;

    @Relationship(type = "HAS_SKILL", direction = Relationship.Direction.OUTGOING)
    private List<HasSkillRelationship> skills = new ArrayList<>();

    @Relationship(type = "WORKED_AT", direction = Relationship.Direction.OUTGOING)
    private List<WorkedAtRelationship> companies = new ArrayList<>();

    @Relationship(type = "HELD_POSITION", direction = Relationship.Direction.OUTGOING)
    private List<HeldPositionRelationship> positions = new ArrayList<>();

    @Relationship(type = "STUDIED_AT", direction = Relationship.Direction.OUTGOING)
    private List<StudiedAtRelationship> schools = new ArrayList<>();

    @Relationship(type = "WORKED_ON", direction = Relationship.Direction.OUTGOING)
    private List<WorkedOnRelationship> projects = new ArrayList<>();

    @Relationship(type = "HAS_CERTIFICATION", direction = Relationship.Direction.OUTGOING)
    private List<HasCertificationRelationship> certifications = new ArrayList<>();

    public PersonNode() {}

    public PersonNode(Long userId) {
        this.userId = userId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getAnonymousId() { return anonymousId; }
    public void setAnonymousId(String anonymousId) { this.anonymousId = anonymousId; }
    public String getIndustry() { return industry; }
    public void setIndustry(String industry) { this.industry = industry; }
    public Integer getYearsExperience() { return yearsExperience; }
    public void setYearsExperience(Integer yearsExperience) { this.yearsExperience = yearsExperience; }
    public List<HasSkillRelationship> getSkills() { return skills; }
    public void setSkills(List<HasSkillRelationship> skills) { this.skills = skills; }
    public List<WorkedAtRelationship> getCompanies() { return companies; }
    public void setCompanies(List<WorkedAtRelationship> companies) { this.companies = companies; }
    public List<HeldPositionRelationship> getPositions() { return positions; }
    public void setPositions(List<HeldPositionRelationship> positions) { this.positions = positions; }
    public List<StudiedAtRelationship> getSchools() { return schools; }
    public void setSchools(List<StudiedAtRelationship> schools) { this.schools = schools; }
    public List<WorkedOnRelationship> getProjects() { return projects; }
    public void setProjects(List<WorkedOnRelationship> projects) { this.projects = projects; }
    public List<HasCertificationRelationship> getCertifications() { return certifications; }
    public void setCertifications(List<HasCertificationRelationship> certifications) { this.certifications = certifications; }
}
