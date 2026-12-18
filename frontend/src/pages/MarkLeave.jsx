import { useMemo, useState } from "react";
import { DEMO_DATE, facultyNames, getEntriesForDate, periodTimes } from "../data";

const reasons = ["Medical Leave", "Academic Conference / Seminar", "University Exam Invigilation", "Personal Emergency"];

export default function MarkLeave({ onSubmit }) {
  const [faculty, setFaculty] = useState(facultyNames[0]);
  const [date, setDate] = useState(DEMO_DATE);
  const [selected, setSelected] = useState([]);
  const [reason, setReason] = useState("Medical Leave");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  const affected = useMemo(() => getEntriesForDate(date).filter(entry =>
    entry.faculty === faculty && selected.includes(entry.period)
  ), [faculty, selected, date]);

  function togglePeriod(id) {
    setMessage("");
    setSelected(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id].sort((a, b) => a - b));
  }

  function submit(e) {
    e.preventDefault();
    if (!selected.length) { setMessage("Please select at least one period."); return; }
    if (!affected.length) { setMessage("No classes are scheduled for this faculty in the selected periods on this date."); return; }
    onSubmit({ faculty, date, periods: selected, reason, notes });
  }

  return <>
    <div className="page-heading"><p className="eyebrow">FACULTY MANAGEMENT</p><h1>Mark Faculty Leave</h1><p>Choose a faculty member, date and periods. Only their scheduled classes will appear.</p></div>
    <div className="leave-layout">
      <form className="panel form-panel" onSubmit={submit}>
        <div className="panel-heading"><h2>Leave Details</h2><span className="required-note">* Required fields</span></div>
        <label className="field-label">Faculty Member *<select value={faculty} onChange={e => { setFaculty(e.target.value); setMessage(""); }}>{facultyNames.map(name => <option key={name}>{name}</option>)}</select></label>
        <label className="field-label">Leave Date *<input type="date" value={date} onChange={e => { setDate(e.target.value); setMessage(""); }} required /></label>
        <div className="field-label">Select Periods *<div className="period-grid">{periodTimes.map((time, i) => <button type="button" key={i + 1} className={`period-choice ${selected.includes(i + 1) ? "chosen" : ""}`} onClick={() => togglePeriod(i + 1)}><strong>P{i + 1}</strong><span>{time}</span></button>)}</div></div>
        <div className="period-actions"><button type="button" className="text-button" onClick={() => setSelected([1, 2, 3, 4, 5, 6])}>Select full day</button><button type="button" className="text-button muted" onClick={() => setSelected([])}>Clear selection</button></div>
        <label className="field-label">Reason for Leave *<select value={reason} onChange={e => setReason(e.target.value)}>{reasons.map(item => <option key={item}>{item}</option>)}</select></label>
        <label className="field-label">Additional Notes <textarea rows="3" placeholder="Add handover notes or other details..." value={notes} onChange={e => setNotes(e.target.value)} /></label>
        <div className="form-footer"><span className="muted">Selected: {selected.length} of 6 periods</span><button className="btn btn-primary" type="submit">Submit Leave Request →</button></div>
        {message && <p className="form-message error-message">{message}</p>}
      </form>

      <aside className="panel impact-panel">
        <div className="panel-heading"><div><h2>Summary of Affected Classes</h2><p>{date} · {affected.length} matching classes</p></div><span className="impact-count">{affected.length}</span></div>
        {affected.length ? affected.map(entry => <div className="impact-item" key={entry.id}><div className="impact-period">P{entry.period}</div><div className="impact-details"><strong>{entry.subject} · {entry.section}</strong><span>{entry.title} · {periodTimes[entry.period - 1]}</span><small>Substitute will be checked when you submit</small></div></div>) : <div className="empty-state">Select a period that contains a class for {faculty}. The affected classes will appear here.</div>}
        <div className="impact-summary"><div><span>Selected periods</span><strong>{selected.length}</strong></div><div><span>Classes affected</span><strong>{affected.length}</strong></div></div>
        <p className="helper-note">Demo timetable includes five weekdays. Weekend dates have no scheduled classes.</p>
      </aside>
    </div>
  </>;
}
