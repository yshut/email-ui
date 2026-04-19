import { NavLink } from 'react-router-dom';
import { Mail, Send, FileText, Trash2, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { FOLDER_NAMES_ZH, FOLDER_NAMES_EN, useLang } from './LangContext';

export function AppSidebar() {
  const { logout, user } = useAuthStore();
  const { lang } = useLang();
  const labels = lang === 'zh' ? FOLDER_NAMES_ZH : FOLDER_NAMES_EN;

  const folders = [
    { to: '/', icon: Mail, label: labels['/'] },
    { to: '/sent', icon: Send, label: labels['/sent'] },
    { to: '/drafts', icon: FileText, label: labels['/drafts'] },
    { to: '/trash', icon: Trash2, label: labels['/trash'] },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="logo-icon">
          <path d="M13 3C7.5 3 3 7.5 3 13s4.5 10 10 10c.9 0 1.8-.1 2.7-.3A8.5 8.5 0 0 1 13 3z" fill="rgba(245,200,66,0.85)"/>
          <path d="M21.5 10.3C20.3 6.1 16.5 3 12 3a9 9 0 0 0 0 18c1.3 0 2.6-.3 3.7-.8A8.5 8.5 0 0 1 21.5 10.3z" fill="rgba(245,200,66,0.4)"/>
        </svg>
        <span className="logo-text">月光邮差</span>
      </div>

      <nav className="sidebar-nav">
        {folders.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item--active' : ''}`
            }
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}
        >
          <Settings size={16} />
          <span>{labels['/settings']}</span>
        </NavLink>

        <div className="sidebar-user">
          <div className="user-info">
            <span className="user-email">{user?.email}</span>
          </div>
          <button onClick={logout} className="logout-btn" title="退出登录">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
