package com.eventops.eventmanagement.controller;

import com.eventops.eventmanagement.entity.Session;
import com.eventops.eventmanagement.service.SessionService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService service;

    public SessionController(SessionService service) {
        this.service = service;
    }

    @GetMapping
    public List<Session> getAll(@RequestParam(required = false) Long eventId) {
        if (eventId != null) {
            return service.findByEventId(eventId);
        }
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Session getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Session> create(@Valid @RequestBody Session session) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(session));
    }

    @PutMapping("/{id}")
    public Session update(@PathVariable Long id, @Valid @RequestBody Session session) {
        return service.update(id, session);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}