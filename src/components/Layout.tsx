import { NavLink } from 'react-router-dom';
import { useStore } from '../store';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, submissions, toasts, removeToast } = useStore();
  const mySubmissions = submissions.filter(s => s.submitted_by === currentUser.name);
  const pending = mySubmissions.filter(s => s.status === 'In Review').length;
  return (
    <div className="layout">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <div className="header-brand">
            <div className="header-brand-logo">R</div>
            RootData · Human Dashboard
          </div>
          <nav className="nav">
            <NavLink to="/" end className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
              词条列表
            </NavLink>
            <NavLink to="/my-submissions" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
              我的提交{pending ? ` (${pending})` : ''}
            </NavLink>
          </nav>
        </div>
        <div className="user-chip">
          <div className="avatar">{currentUser.name[0].toUpperCase()}</div>
          {currentUser.name}
          {currentUser.did_bound && <span className="did-badge">DID</span>}
        </div>
      </header>
      <main className="main">{children}</main>
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.kind}`} onClick={() => removeToast(t.id)}>
            <span style={{ fontSize: 16 }}>
              {t.kind === 'success' ? '✓' : t.kind === 'error' ? '✕' : 'ℹ'}
            </span>
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
