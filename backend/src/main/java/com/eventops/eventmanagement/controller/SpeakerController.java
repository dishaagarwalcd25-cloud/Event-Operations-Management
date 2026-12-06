package com.eventops.eventmanagement.controller;

import com.eventops.eventmanagement.entity.Speaker;
import com.eventops.eventmanagement.service.SpeakerService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/speakers")
public class SpeakerController {

    private final SpeakerService service;

    public SpeakerController(SpeakerService service) {
        this.service = service;
    }

    @GetMapping
    public List<Speaker> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Speaker getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Speaker> create(@Valid @RequestBody Speaker speaker) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(speaker));
    }

    @PutMapping("/{id}")
    public Speaker update(@PathVariable Long id, @Valid @RequestBody Speaker speaker) {
        return service.update(id, speaker);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}