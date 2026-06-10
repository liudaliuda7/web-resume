package com.webresume.dto;

import java.util.List;

public class AtsDimensionScore {
    private String dimension;
    private int score;
    private String summary;
    private List<String> findings;

    public AtsDimensionScore() {}

    public AtsDimensionScore(String dimension, int score, String summary, List<String> findings) {
        this.dimension = dimension;
        this.score = score;
        this.summary = summary;
        this.findings = findings;
    }

    public String getDimension() { return dimension; }
    public void setDimension(String dimension) { this.dimension = dimension; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public List<String> getFindings() { return findings; }
    public void setFindings(List<String> findings) { this.findings = findings; }
}
