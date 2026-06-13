package com.webresume.graph.node;

import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;

@Node("Position")
public class PositionNode {
    @Id @GeneratedValue
    private Long id;

    private String title;
    private String level;
    private String function;

    public PositionNode() {}

    public PositionNode(String title) {
        this.title = title;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }
    public String getFunction() { return function; }
    public void setFunction(String function) { this.function = function; }
}
