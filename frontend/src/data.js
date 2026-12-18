export const DEMO_DATE = "2026-12-18";

// Small, consistent demo dataset: 5 faculty, 4 subjects, 3 sections.
export const facultyNames = [
  "Dr. Arvind Kulkarni",
  "Prof. Meera Deshmukh",
  "Dr. Rajesh Nair",
  "Prof. Sneha Iyer",
  "Prof. Vikram Joshi",
];

export const subjects = [
  { code: "CS-201", title: "Data Structures", eligible: ["Prof. Meera Deshmukh", "Dr. Arvind Kulkarni"] },
  { code: "CS-304", title: "Database Systems", eligible: ["Dr. Rajesh Nair", "Dr. Arvind Kulkarni"] },
  { code: "CS-308", title: "Operating Systems", eligible: ["Prof. Meera Deshmukh", "Prof. Vikram Joshi"] },
  { code: "CS-402", title: "Computer Networks", eligible: ["Prof. Sneha Iyer", "Dr. Rajesh Nair"] },
];

export const sections = ["CSE-2A", "CSE-3A", "CSE-3B"];
export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const periodTimes = [
  "08:50–09:40", "09:50–10:40", "10:50–11:40",
  "11:45–12:35", "13:30–14:20", "14:25–15:15"
];

const weeklyTemplates = [
  { faculty: "Dr. Arvind Kulkarni", period: 1, code: "CS-201", section: "CSE-2A" },
  { faculty: "Dr. Arvind Kulkarni", period: 4, code: "CS-304", section: "CSE-3A" },
  { faculty: "Prof. Meera Deshmukh", period: 2, code: "CS-201", section: "CSE-3A" },
  { faculty: "Prof. Meera Deshmukh", period: 5, code: "CS-308", section: "CSE-2A" },
  { faculty: "Dr. Rajesh Nair", period: 3, code: "CS-304", section: "CSE-3B" },
  { faculty: "Dr. Rajesh Nair", period: 6, code: "CS-402", section: "CSE-3A" },
  { faculty: "Prof. Sneha Iyer", period: 1, code: "CS-402", section: "CSE-3B" },
  { faculty: "Prof. Sneha Iyer", period: 5, code: "CS-308", section: "CSE-3B" },
  { faculty: "Prof. Vikram Joshi", period: 3, code: "CS-308", section: "CSE-2A" },
  { faculty: "Prof. Vikram Joshi", period: 6, code: "CS-402", section: "CSE-2A" },
];

const subjectByCode = Object.fromEntries(subjects.map(subject => [subject.code, subject]));

// The same basic weekly pattern rotates by one period each weekday, so changing
// the selected date changes the displayed timetable instead of always showing today.
export const timetableEntries = weekdays.flatMap((day, dayIndex) =>
  weeklyTemplates.map((template, index) => {
    const subject = subjectByCode[template.code];
    return {
      id: `${dayIndex + 1}-${index + 1}`,
      dayOfWeek: dayIndex + 1,
      dayName: day,
      faculty: template.faculty,
      period: ((template.period - 1 + dayIndex) % 6) + 1,
      subject: subject.code,
      section: template.section,
      title: subject.title,
      eligible: subject.eligible.filter(name => name !== template.faculty),
    };
  })
);

export function getWeekdayNumber(date) {
  if (!date) return 0;
  const day = new Date(`${date}T00:00:00`).getDay();
  return day >= 1 && day <= 5 ? day : 0;
}

export function getEntriesForDate(date) {
  const weekday = getWeekdayNumber(date);
  return weekday ? timetableEntries.filter(entry => entry.dayOfWeek === weekday) : [];
}

export function getEligibleCandidates(entry, date, substitutions = [], leaveRecords = []) {
  const weekday = getWeekdayNumber(date);
  if (!weekday) return [];
  return (entry.eligible || []).filter(name => {
    const alreadyTeaching = timetableEntries.some(item =>
      item.dayOfWeek === weekday && item.period === entry.period && item.faculty === name
    );
    const onLeave = leaveRecords.some(record =>
      record.faculty === name && record.date === date && record.periods.includes(entry.period)
    );
    const alreadyAllocated = substitutions.some(item =>
      item.entryId !== entry.id && item.date === date && item.periodNo === entry.period &&
      item.substitute === name && item.status !== "Uncovered"
    );
    return !alreadyTeaching && !onLeave && !alreadyAllocated;
  });
}
