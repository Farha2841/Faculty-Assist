package com.facultyassist.model;

import java.util.Set;

public record Faculty(String id, String name, String department, String email,
                      Set<String> subjects, boolean active) {}
