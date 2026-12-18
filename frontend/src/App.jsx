import { useState } from "react";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import MarkLeave from "./pages/MarkLeave";
import Timetable from "./pages/Timetable";
import { DEMO_DATE, facultyNames, getEligibleCandidates, getEntriesForDate, timetableEntries } from "./data";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [leaveRecords, setLeaveRecords] = useState([]);
  // Start with a clean dashboard. No substitutions are pre-assigned in the demo.
  const [substitutions, setSubstitutions] = useState([]);

  function addLeave(record) {
    const dayEntries = getEntriesForDate(record.date);
    const affectedEntries = dayEntries.filter(entry =>
      entry.faculty === record.faculty && record.periods.includes(entry.period)
    );

    const newRows = affectedEntries.map(entry => {
      const id = `${entry.id}-${record.date}-${Date.now()}-${entry.period}`;
      const candidate = getEligibleCandidates(entry, record.date, substitutions, leaveRecords)[0] || null;
      return {
        id,
        entryId: entry.id,
        absent: record.faculty,
        subject: `${entry.subject} · ${entry.section}`,
        period: `P${entry.period}`,
        periodNo: entry.period,
        substitute: candidate || "—",
        status: candidate ? "Pending" : "Uncovered",
        date: record.date,
        title: entry.title,
        eligible: entry.eligible,
      };
    });

    setLeaveRecords(current => [{ ...record, id: Date.now(), affectedCount: affectedEntries.length }, ...current]);
    setSubstitutions(current => [...newRows, ...current]);
    setPage("timetable");
  }

  function assignSubstitute(id, name) {
    setSubstitutions(current => {
      const target = current.find(item => item.id === id);
      if (!target) return current;
      const entry = timetableEntries.find(item => item.id === target.entryId);
      if (!entry) return current;
      const candidates = getEligibleCandidates(entry, target.date, current, leaveRecords);
      // A currently recommended candidate is reserved for this slot; allow that same choice.
      const isCurrentRecommendation = target.substitute === name && target.status === "Pending";
      if (!candidates.includes(name) && !isCurrentRecommendation) return current;
      return current.map(item => item.id === id ? { ...item, substitute: name, status: "Assigned" } : item);
    });
  }

  const availableFaculty = facultyNames;
  return (
    <Layout page={page} setPage={setPage}>
      {page === "dashboard" && <Dashboard substitutions={substitutions} assignSubstitute={assignSubstitute} setPage={setPage} leaveRecords={leaveRecords} availableFaculty={availableFaculty} />}
      {page === "leave" && <MarkLeave onSubmit={addLeave} />}
      {page === "timetable" && <Timetable substitutions={substitutions} leaveRecords={leaveRecords} setPage={setPage} />}
    </Layout>
  );
}
