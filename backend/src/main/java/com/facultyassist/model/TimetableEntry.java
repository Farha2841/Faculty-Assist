package com.facultyassist.model;

import java.time.LocalDate;
import java.time.LocalTime;

public record TimetableEntry(String id, String facultyId, String facultyName,
        String subjectCode, String subjectName, String section, String department,
        LocalDate date, int period, LocalTime startTime, LocalTime endTime,
        String status, String substituteFacultyId, String substituteFacultyName) {}
