package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;

public class GlossaryRequest {
    @NotBlank
    private String term;
    private String locale = "*";
    private String translation;

    public String getTerm() { return term; }
    public void setTerm(String term) { this.term = term; }
    public String getLocale() { return locale; }
    public void setLocale(String locale) { this.locale = locale; }
    public String getTranslation() { return translation; }
    public void setTranslation(String translation) { this.translation = translation; }
}
