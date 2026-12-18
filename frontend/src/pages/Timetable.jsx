import { useMemo, useState } from "react";
import { DEMO_DATE, facultyNames, getEntriesForDate, periodTimes } from "../data";

export default function Timetable({ substitutions, leaveRecords, setPage }) {
  const [date, setDate] = useState(() => leaveRecords[0]?.date || DEMO_DATE);
  const [department, setDepartment] = useState("Computer Science & Engg.");
  const [section, setSection] = useState("all");

  const rows = useMemo(() => {
    const dayEntries = getEntriesForDate(date);
    const dayRecords = substitutions.filter(item => item.date === date);
    return facultyNames.map(name => {
      const cells = Array.from({ length: 6 }, () => ["FREE", "No scheduled class", ""]);
      dayEntries.filter(entry => entry.faculty === name).forEach(entry => {
        cells[entry.period - 1] = ["BUSY", `${entry.subject} · ${entry.section}`, entry.title];
      });
      dayRecords.forEach(record => {
        if (record.absent === name) {
          cells[record.periodNo - 1] = record.status === "Uncovered"
            ? ["UNCOVERED", record.subject, "Needs HOD action"]
            : record.status === "Pending"
              ? ["PENDING", record.subject, `Recommended: ${record.substitute}`]
              : ["SUBSTITUTED", record.subject, `Sub: ${record.substitute}`];
        }
        if (record.substitute === name && record.status !== "Uncovered") {
          cells[record.periodNo - 1] = [record.status === "Pending" ? "PENDING" : "SUBSTITUTING", record.subject, `For ${record.absent}`];
        }
      });
      const leave = leaveRecords.find(record => record.faculty === name && record.date === date);
      const scheduledCount = dayEntries.filter(entry => entry.faculty === name).length;
      return { name, note: leave ? `${leave.reason} · Leave recorded` : `${scheduledCount} scheduled classes`, cells };
    });
  }, [substitutions, leaveRecords, date]);

  const uncovered = substitutions.filter(item => item.date === date && item.status === "Uncovered");
  const visibleRows = rows.filter(row => {
    if (department !== "Computer Science & Engg.") return false;
    return section === "all" || row.cells.some(cell => cell[1]?.includes(section));
  });
  const dayHasClasses = getEntriesForDate(date).length > 0;

  return <>
    <div className="page-heading heading-row"><div><p className="eyebrow">SCHEDULE OVERVIEW</p><h1>Daily Timetable Matrix</h1><p>Choose a date to view that weekday's faculty schedule and substitution status.</p></div><div className="legend"><span className="pill pill-free">FREE</span><span className="pill pill-busy">BUSY</span><span className="pill pill-sub">PENDING / SUBSTITUTED</span><span className="pill pill-uncovered">UNCOVERED</span></div></div>
    <section className="panel filters">
      <label className="field-label">Date<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
      <label className="field-label">Department<select value={department} onChange={e => setDepartment(e.target.value)}><option>Computer Science &amp; Engg.</option><option>Electronics &amp; Comm.</option><option>Mechanical Engineering</option></select></label>
      <label className="field-label">Class / Section<select value={section} onChange={e => setSection(e.target.value)}><option value="all">All Sections</option><option>CSE-2A</option><option>CSE-3A</option><option>CSE-3B</option></select></label>
      <button className="btn btn-primary filter-action" onClick={() => setPage("leave")}>＋ Mark Leave</button>
    </section>
    {uncovered.length > 0 && <div className="attention-strip"><strong>! &nbsp;{uncovered.length} Uncovered Slots Require HOD Attention</strong><span>{uncovered.map(item => `${item.subject.split(" · ")[0]} (${item.period} · ${item.absent})`).join("  |  ")}</span><button onClick={() => setPage("dashboard")}>Resolve in Dashboard →</button></div>}
    <div className="table-wrap timetable-wrap"><table className="timetable"><thead><tr><th className="faculty-col">Faculty Member</th>{periodTimes.map((time, index) => <th key={index}>Period {index + 1}<small>{time}</small></th>)}</tr></thead><tbody>
      {visibleRows.map(row => <tr key={row.name}><td className="faculty-cell"><strong>{row.name}</strong><span>{row.note}</span></td>{row.cells.map((cell, index) => <td key={index}><div className={`schedule-cell cell-${cell[0].toLowerCase()}`}><b>{cell[0]}</b><span>{cell[1]}</span>{cell[2] && <small>{cell[2]}</small>}</div></td>)}</tr>)}
      {(!dayHasClasses || visibleRows.length === 0) && <tr><td colSpan="7"><div className="empty-state">{!dayHasClasses ? "No demo classes are scheduled on weekends. Select a Monday–Friday date." : "No timetable records are available for this department or section."}</div></td></tr>}
    </tbody></table></div>
    <p className="table-footnote">Demo schedule for {date}. The weekday timetable changes with the selected date. New leave requests and approved substitutions update this view.</p>
  </>;
}
