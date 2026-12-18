export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="brand">
          <span className="logo">✓</span> Task Manager
        </div>
        <h1>Organize your work and get more done.</h1>
        <p>A simple, secure place to plan your tasks, set priorities, and never miss a deadline.</p>
        <ul className="hero-list">
          <li>Track status from to-do to done</li>
          <li>Set priorities and due dates</li>
          <li>Search and filter in seconds</li>
        </ul>
      </div>
      <div className="auth-panel">
        <div className="auth-card">
          <div>
            <h2>{title}</h2>
            <p className="subtitle">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}