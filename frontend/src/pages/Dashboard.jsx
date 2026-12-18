import { useMemo, useState } from "react";
import { facultyNames, getEligibleCandidates, timetableEntries } from "../data";

export default function Dashboard({ substitutions, assignSubstitute, setPage, leaveRecords }) {
  const [selected, setSelected] = useState(null);
  const [chosen, setChosen] = useState("");
  const uncovered = substitutions.filter(item => item.status === "Uncovered").length;
  const assigned = substitutions.filter(item => item.status === "Assigned").length;
  const pending = substitutions.filter(item => item.status === "Pending").length;

  const candidateOptions = useMemo(() => {
    if (!selected) return [];
    const entry = timetableEntries.find(item => item.id === selected.entryId);
    if (!entry) return [];
    const available = getEligibleCandidates(entry, selected.date, substitutions, leaveRecords);
    if (selected.status === "Pending" && selected.substitute !== "—" && !available.includes(selected.substitute)) {
      return [selected.substitute, ...available];
    }
    return available;
  }, [selected, substitutions, leaveRecords]);

  function openAssign(row) {
    setSelected(row);
    const entry = timetableEntries.find(item => item.id === row.entryId);
    const options = entry ? getEligibleCandidates(entry, row.date, substitutions, leaveRecords) : [];
    setChosen(row.status === "Pending" && row.substitute !== "—" ? row.substitute : options[0] || "");
  }

  const recentLeaves = leaveRecords.slice(0, 5);

  return <>
    <div className="page-heading heading-row">
      <div><p className="eyebrow">OVERVIEW</p><h1>HOD Operations Dashboard</h1><p>Monitor faculty availability and manage class substitutions.</p></div>
      <div className="heading-actions"><button className="btn btn-light" onClick={() => setPage("timetable")}>▤ View Timetable</button><button className="btn btn-primary" onClick={() => setPage("leave")}>＋ Mark Faculty Leave</button></div>
    </div>

    <section className="stats-grid">
      <Stat label="Faculty in Demo" value={String(facultyNames.length)} note="Computer Science department" icon="♙" />
      <Stat label="Leave Requests" value={String(leaveRecords.length)} note="Submitted in this session" icon="◷" />
      <Stat label="Pending Approval" value={String(pending)} note="Review recommendations" icon="⇄" />
      <Stat label="Uncovered Classes" value={String(uncovered)} note="Needs HOD attention" icon="!" alert />
    </section>

    <section className="section-block">
      <div className="section-title"><div><h2>Recent Leave Requests</h2><p>Only requests submitted during this test session</p></div><button className="text-button" onClick={() => setPage("leave")}>+ Add leave</button></div>
      {recentLeaves.length ? <div className="absence-grid">{recentLeaves.map(record => <article className="absence-card" key={record.id}><div className="person-row"><div className="person-avatar">{record.faculty.split(" ").slice(-1)[0][0]}</div><div><strong>{record.faculty}</strong><span>{record.reason} · {record.date}</span></div></div><div className="card-foot"><span>{record.periods.length} periods selected</span><span className="status-text warning-text">{record.affectedCount} classes affected</span></div></article>)}</div> : <div className="empty-state">No leave requests yet. Use “Mark Faculty Leave” to start a test. This dashboard starts clean so you can see exactly what the system creates.</div>}
    </section>

    <section className="section-block">
      <div className="section-title"><div><h2>Substitution Requests</h2><p>Recommendations appear here after leave is submitted</p></div><button className="text-button" onClick={() => setPage("timetable")}>View timetable →</button></div>
      <div className="table-wrap"><table><thead><tr><th>Absent Faculty</th><th>Class / Subject</th><th>Period</th><th>Recommended Substitute</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{substitutions.length ? substitutions.map(row => <tr key={row.id}><td>{row.absent}</td><td>{row.subject}</td><td>{row.period}</td><td>{row.substitute}</td><td><span className={`pill ${row.status === "Assigned" ? "pill-free" : row.status === "Pending" ? "pill-sub" : "pill-uncovered"}`}>{row.status === "Pending" ? "Pending approval" : row.status}</span></td><td><button className="small-btn" onClick={() => openAssign(row)}>{row.status === "Assigned" ? "Change" : row.status === "Pending" ? "Review" : "Assign"}</button></td></tr>) : <tr><td colSpan="6"><div className="empty-state">No substitution requests yet. Submit a leave request to generate recommendations.</div></td></tr>}</tbody>
      </table></div>
    </section>

    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" onClick={e => e.stopPropagation()}><div className="section-title"><div><h2>{selected.status === "Pending" ? "Review Recommendation" : "Assign Substitute"}</h2><p>{selected.subject} · {selected.period} · {selected.date}</p></div><button className="icon-button" onClick={() => setSelected(null)}>×</button></div><label className="field-label">Eligible and available faculty<select value={chosen} onChange={e => setChosen(e.target.value)}><option value="">Choose faculty</option>{candidateOptions.map(name => <option key={name}>{name}</option>)}</select></label>{candidateOptions.length === 0 && <p className="helper-note">No eligible faculty is currently available for this period. Keep the slot uncovered or review the timetable.</p>}<div className="modal-actions"><button className="btn btn-light" onClick={() => setSelected(null)}>Cancel</button><button className="btn btn-primary" disabled={!chosen} onClick={() => { assignSubstitute(selected.id, chosen); setSelected(null); }}>{selected.status === "Pending" ? "Approve & Assign" : "Confirm Assignment"}</button></div></div></div>}
  </>;
}

function Stat({ label, value, note, icon, alert }) {
  return <article className="stat-card"><div className={`stat-icon ${alert ? "alert-icon" : ""}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small>{note}</small></article>;
}
