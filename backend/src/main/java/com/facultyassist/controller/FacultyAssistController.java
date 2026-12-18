package com.facultyassist.controller;

import com.facultyassist.dto.CreateLeaveRequest;
import com.facultyassist.model.*;
import com.facultyassist.service.FacultyAssistService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class FacultyAssistController {
    private final FacultyAssistService service;
    public FacultyAssistController(FacultyAssistService service) { this.service = service; }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "ok", "application", "Faculty Assist API"); }

    @GetMapping("/faculty")
    public Collection<Faculty> faculty() { return service.getFaculty(); }

    @GetMapping("/timetable")
    public List<TimetableEntry> timetable(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String section) {
        return service.getTimetable(date, department, section);
    }

    @GetMapping("/leaves")
    public Collection<LeaveRequest> leaves() { return service.getLeaves(); }

    @PostMapping("/leaves")
    public ResponseEntity<LeaveRequest> createLeave(@Valid @RequestBody CreateLeaveRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createLeave(request));
    }

    @GetMapping("/substitutions")
    public Collection<Substitution> substitutions() { return service.getSubstitutions(); }

    @PostMapping("/substitutions/{id}/approve")
    public Substitution approve(@PathVariable String id) { return service.approve(id); }

    @PutMapping("/substitutions/{id}/reassign")
    public Substitution reassign(@PathVariable String id, @RequestBody Map<String, String> body) {
        return service.reassign(id, body.get("facultyId"));
    }
}
