package com.webresume.controller;

import com.webresume.dto.TemplateRequest;
import com.webresume.dto.TemplateResponse;
import com.webresume.service.TemplateService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/templates")
public class TemplateController {

    private final TemplateService templateService;

    public TemplateController(TemplateService templateService) {
        this.templateService = templateService;
    }

    @GetMapping
    public ResponseEntity<List<TemplateResponse>> list(Authentication authentication) {
        List<TemplateResponse> templates = templateService.listByUser(authentication.getName());
        return ResponseEntity.ok(templates);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TemplateResponse> getById(@PathVariable Long id, Authentication authentication) {
        TemplateResponse template = templateService.getById(id, authentication.getName());
        return ResponseEntity.ok(template);
    }

    @PostMapping
    public ResponseEntity<TemplateResponse> create(@Valid @RequestBody TemplateRequest request, Authentication authentication) {
        TemplateResponse template = templateService.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(template);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TemplateResponse> update(@PathVariable Long id, @Valid @RequestBody TemplateRequest request, Authentication authentication) {
        TemplateResponse template = templateService.update(id, request, authentication.getName());
        return ResponseEntity.ok(template);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        templateService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
