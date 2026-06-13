package com.webresume.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class TranslateResumeRequest {
    @NotBlank
    private String resumeData;
    @NotBlank
    private String sourceLocale;
    @NotBlank
    private String targetLocale;
    private List<String> glossaryTerms;
    @NotBlank
    private String apiKey;
    private String baseUrl;
    private String model;

    public String getResumeData() { return resumeData; }
    public void setResumeData(String resumeData) { this.resumeData = resumeData; }
    public String getSourceLocale() { return sourceLocale; }
    public void setSourceLocale(String sourceLocale) { this.sourceLocale = sourceLocale; }
    public String getTargetLocale() { return targetLocale; }
    public void setTargetLocale(String targetLocale) { this.targetLocale = targetLocale; }
    public List<String> getGlossaryTerms() { return glossaryTerms; }
    public void setGlossaryTerms(List<String> glossaryTerms) { this.glossaryTerms = glossaryTerms; }
    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }
    public String getBaseUrl() { return baseUrl; }
    public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
}
