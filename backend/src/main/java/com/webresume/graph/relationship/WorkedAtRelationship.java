package com.webresume.graph.relationship;

import com.webresume.graph.node.CompanyNode;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.RelationshipProperties;
import org.springframework.data.neo4j.core.schema.TargetNode;

@RelationshipProperties
public class WorkedAtRelationship {
    @Id @GeneratedValue
    private Long id;

    @TargetNode
    private CompanyNode company;

    private String startDate;
    private String endDate;
    private String positionTitle;
    private Boolean isCurrent;

    public WorkedAtRelationship() {}

    public WorkedAtRelationship(CompanyNode company, String positionTitle, String startDate, String endDate) {
        this.company = company;
        this.positionTitle = positionTitle;
        this.startDate = startDate;
        this.endDate = endDate;
        this.isCurrent = endDate == null || endDate.isBlank();
    }

    public Long getId() { return id; }
    public CompanyNode getCompany() { return company; }
    public void setCompany(CompanyNode company) { this.company = company; }
    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }
    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }
    public String getPositionTitle() { return positionTitle; }
    public void setPositionTitle(String positionTitle) { this.positionTitle = positionTitle; }
    public Boolean getIsCurrent() { return isCurrent; }
    public void setIsCurrent(Boolean isCurrent) { this.isCurrent = isCurrent; }
}
