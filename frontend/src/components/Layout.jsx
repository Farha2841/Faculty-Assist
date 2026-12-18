const navItems = [
  { id: "dashboard", icon: "▦", label: "Faculty Dashboard" },
  { id: "leave", icon: "▣", label: "Mark Leave" },
  { id: "timetable", icon: "▤", label: "Timetable" },
];

export default function Layout({ page, setPage, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-mark">✦</div>
            <div><strong>Faculty Assist</strong><small>Smart Substitution System</small></div>
          </div>
          <nav className="nav-list">
            {navItems.map(item => (
              <button key={item.id} onClick={() => setPage(item.id)} className={`nav-item ${page === item.id ? "active" : ""}`}>
                <span className="nav-icon">{item.icon}</span>{item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="sidebar-footer">
          <strong>Ensuring Every Class Has a Faculty.</strong>
          <span>Dept. of Computer Science &amp; Engg.</span>
        </div>
      </aside>
      <section className="workspace">
        <header className="topbar">
          <div><strong>Welcome back, Dr. Kavita Rao</strong><span>Thursday, Dec 17, 2026 · Fall Semester · Week 14</span></div>
          <div className="profile-area"><button className="notification" title="Notifications">♧<i /></button><div className="avatar">KR</div><div className="profile-name"><strong>Dr. Kavita Rao</strong><span>HOD · Computer Science</span></div></div>
        </header>
        <main className="page-content">{children}</main>
      </section>
    </div>
  );
}