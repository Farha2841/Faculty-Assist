package com.facultyassist.model;

import java.time.LocalDate;
import java.util.List;

public record LeaveRequest(String id, String facultyId, String facultyName,
        LocalDate date, List<Integer> periods, String reason, String notes, String status) {}
