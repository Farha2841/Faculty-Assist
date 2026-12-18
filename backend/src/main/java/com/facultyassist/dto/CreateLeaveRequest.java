package com.facultyassist.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public record CreateLeaveRequest(
    @NotBlank String facultyId,
    @NotNull LocalDate date,
    @NotEmpty List<Integer> periods,
    @NotBlank String reason,
    String notes
) {}
