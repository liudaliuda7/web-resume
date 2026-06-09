package com.webresume.dto;

public class TemplateResponse {
    private Long id;
    private String name;
    private String layout;
    private String colors;
    private String font;
    private String sections;
    private String createdAt;
    private String updatedAt;

    public TemplateResponse() {}

    public TemplateResponse(Long id, String name, String layout, String colors, String font, String sections, String createdAt, String updatedAt) {
        this.id = id;
        this.name = name;
        this.layout = layout;
        this.colors = colors;
        this.font = font;
        this.sections = sections;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLayout() { return layout; }
    public void setLayout(String layout) { this.layout = layout; }
    public String getColors() { return colors; }
    public void setColors(String colors) { this.colors = colors; }
    public String getFont() { return font; }
    public void setFont(String font) { this.font = font; }
    public String getSections() { return sections; }
    public void setSections(String sections) { this.sections = sections; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
