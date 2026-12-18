package com.facultyassist.service;

import com.facultyassist.dto.CreateLeaveRequest;
import com.facultyassist.model.*;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class FacultyAssistService {
    private final Map<String, Faculty> faculty = new LinkedHashMap<>();
    private final List<TimetableEntry> timetable = new ArrayList<>();
    private final Map<String, LeaveRequest> leaves = new LinkedHashMap<>();
    private final Map<String, Substitution> substitutions = new LinkedHashMap<>();
    private final AtomicLong ids = new AtomicLong(100);

    public FacultyAssistService() {
        seed();
    }

    private void seed() {
        faculty.put("F1", new Faculty("F1", "Dr. Arvind Kulkarni", "CSE", "arvind@example.edu", Set.of("DSA", "DBMS"), true));
        faculty.put("F2", new Faculty("F2", "Prof. Meera Deshmukh", "CSE", "meera@example.edu", Set.of("DSA", "Java"), true));
        faculty.put("F3", new Faculty("F3", "Dr. Rajesh Nair", "CSE", "rajesh@example.edu", Set.of("DBMS", "Java"), true));
        faculty.put("F4", new Faculty("F4", "Prof. Sneha Iyer", "CSE", "sneha@example.edu", Set.of("Networks", "DBMS"), true));
        faculty.put("F5", new Faculty("F5", "Prof. Vikram Joshi", "CSE", "vikram@example.edu", Set.of("Java", "Networks"), true));

        LocalDate monday = LocalDate.now().with(java.time.temporal.TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        addEntry("T1","F1","DSA","Data Structures","CSE-2A",monday,1);
        addEntry("T2","F1","DBMS","Database Systems","CSE-2A",monday,3);
        addEntry("T3","F2","Java","Java Programming","CSE-2B",monday,1);
        addEntry("T4","F2","DSA","Data Structures","CSE-3A",monday,4);
        addEntry("T5","F3","DBMS","Database Systems","CSE-3A",monday,2);
        addEntry("T6","F3","Java","Java Programming","CSE-2A",monday,5);
        addEntry("T7","F4","Networks","Computer Networks","CSE-3B",monday,1);
        addEntry("T8","F4","DBMS","Database Systems","CSE-2B",monday,4);
        addEntry("T9","F5","Java","Java Programming","CSE-3B",monday,2);
        addEntry("T10","F5","Networks","Computer Networks","CSE-2A",monday,6);
    }

    private void addEntry(String id, String fid, String code, String subject, String section, LocalDate date, int period) {
        Faculty f = faculty.get(fid);
        LocalTime start = LocalTime.of(9, 0).plusMinutes((period - 1) * 60L);
        timetable.add(new TimetableEntry(id, fid, f.name(), code, subject, section, "CSE",
                date, period, start, start.plusMinutes(50), "BUSY", null, null));
    }

    public Collection<Faculty> getFaculty() { return faculty.values(); }

    public List<TimetableEntry> getTimetable(LocalDate date, String department, String section) {
        LocalDate chosen = date == null ? LocalDate.now().with(java.time.temporal.TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)) : date;
        return timetable.stream()
            .filter(t -> t.date().equals(chosen))
            .filter(t -> department == null || department.isBlank() || t.department().equalsIgnoreCase(department))
            .filter(t -> section == null || section.isBlank() || section.equalsIgnoreCase("All") || t.section().equalsIgnoreCase(section))
            .toList();
    }

    public Collection<LeaveRequest> getLeaves() { return leaves.values(); }
    public Collection<Substitution> getSubstitutions() { return substitutions.values(); }

    public synchronized LeaveRequest createLeave(CreateLeaveRequest request) {
        Faculty absent = faculty.get(request.facultyId());
        if (absent == null) throw new IllegalArgumentException("Faculty member not found.");
        String leaveId = "L" + ids.incrementAndGet();
        LeaveRequest leave = new LeaveRequest(leaveId, absent.id(), absent.name(), request.date(),
                request.periods().stream().distinct().sorted().toList(), request.reason(), request.notes(), "SUBMITTED");
        leaves.put(leaveId, leave);

        for (TimetableEntry entry : timetable) {
            if (entry.facultyId().equals(absent.id()) && entry.date().equals(request.date())
                    && request.periods().contains(entry.period())) {
                Substitution recommendation = recommend(entry);
                substitutions.put(recommendation.id(), recommendation);
            }
        }
        return leave;
    }

    private Substitution recommend(TimetableEntry entry) {
        Set<String> unavailable = new HashSet<>();
        unavailable.add(entry.facultyId());
        timetable.stream()
            .filter(t -> t.date().equals(entry.date()) && t.period() == entry.period())
            .forEach(t -> unavailable.add(t.facultyId()));
        substitutions.values().stream()
            .filter(s -> s.date().equals(entry.date()) && s.period() == entry.period()
                    && !s.status().equals("REJECTED"))
            .forEach(s -> { if (s.recommendedFacultyId() != null) unavailable.add(s.recommendedFacultyId()); });

        Map<String, Integer> workload = new HashMap<>();
        substitutions.values().stream()
            .filter(s -> s.date().equals(entry.date()) && s.status().equals("APPROVED"))
            .forEach(s -> workload.merge(s.recommendedFacultyId(), 1, Integer::sum));

        List<Faculty> candidates = faculty.values().stream()
            .filter(Faculty::active)
            .filter(f -> !unavailable.contains(f.id()))
            .filter(f -> f.subjects().contains(entry.subjectCode()))
            .sorted(Comparator.comparingInt(f -> workload.getOrDefault(f.id(), 0)))
            .toList();

        Faculty best = candidates.isEmpty() ? null : candidates.get(0);
        int score = best == null ? 0 : 100 - workload.getOrDefault(best.id(), 0) * 10;
        String subId = "S" + ids.incrementAndGet();
        return new Substitution(subId, entry.id(), entry.facultyId(), entry.facultyName(),
                entry.subjectCode(), entry.subjectName(), entry.section(), entry.date(), entry.period(),
                best == null ? null : best.id(), best == null ? null : best.name(),
                best == null ? "UNCOVERED" : "PENDING", score);
    }

    public synchronized Substitution approve(String substitutionId) {
        Substitution current = substitutions.get(substitutionId);
        if (current == null) throw new IllegalArgumentException("Substitution not found.");
        if (current.recommendedFacultyId() == null) throw new IllegalArgumentException("No eligible substitute is available.");
        Substitution updated = new Substitution(current.id(), current.timetableEntryId(), current.absentFacultyId(),
                current.absentFacultyName(), current.subjectCode(), current.subjectName(), current.section(),
                current.date(), current.period(), current.recommendedFacultyId(), current.recommendedFacultyName(),
                "APPROVED", current.score());
        substitutions.put(substitutionId, updated);
        return updated;
    }

    public synchronized Substitution reassign(String substitutionId, String facultyId) {
        Substitution current = substitutions.get(substitutionId);
        Faculty selected = faculty.get(facultyId);
        if (current == null) throw new IllegalArgumentException("Substitution not found.");
        if (selected == null || !selected.active()) throw new IllegalArgumentException("Selected faculty member is invalid.");
        if (!selected.subjects().contains(current.subjectCode())) throw new IllegalArgumentException("Selected faculty member is not qualified for this subject.");
        boolean busy = timetable.stream().anyMatch(t -> t.date().equals(current.date())
                && t.period() == current.period() && t.facultyId().equals(facultyId));
        boolean alreadyAssigned = substitutions.values().stream().anyMatch(s -> !s.id().equals(substitutionId)
                && s.date().equals(current.date()) && s.period() == current.period()
                && facultyId.equals(s.recommendedFacultyId()) && !s.status().equals("REJECTED"));
        if (busy || alreadyAssigned) throw new IllegalArgumentException("Selected faculty member is already occupied in this period.");
        Substitution updated = new Substitution(
    current.id(),
    current.timetableEntryId(),
    current.absentFacultyId(),
    current.absentFacultyName(),
    current.subjectCode(),
    current.subjectName(),
    current.section(),
    current.date(),
    current.period(),
    facultyId,
    selected.name(),
    "PENDING",
    current.score()
);
        return updated;
    }
}
