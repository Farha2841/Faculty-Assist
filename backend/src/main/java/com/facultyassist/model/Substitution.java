package com.facultyassist.model;

import java.time.LocalDate;

public record Substitution(String id, String timetableEntryId, String absentFacultyId,
        String absentFacultyName, String subjectCode, String subjectName, String section,
        LocalDate date, int period, String recommendedFacultyId,
        String recommendedFacultyName, String status, int score) {}
