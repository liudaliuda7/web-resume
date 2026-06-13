package com.webresume.dto;

public class GlossaryResponse {
    private Long id;
    private String term;
    private String locale;
    private String translation;

    public GlossaryResponse() {}

    public GlossaryResponse(Long id, String term, String locale, String translation) {
        this.id = id;
        this.term = term;
        this.locale = locale;
        this.translation = translation;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTerm() { return term; }
    public void setTerm(String term) { this.term = term; }
    public String getLocale() { return locale; }
    public void setLocale(String locale) { this.locale = locale; }
    public String getTranslation() { return translation; }
    public void setTranslation(String translation) { this.translation = translation; }
}
