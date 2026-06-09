package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class TemplateRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String layout;

    @NotNull
    private String colors;

    @NotNull
    private String font;

    @NotNull
    private String sections;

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
}
