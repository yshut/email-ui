import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { ConfigProvider, theme } from 'antd';
import { AppSidebar } from './components/AppSidebar';
import { AppHeader } from './components/AppHeader';
import { LoginPage } from './components/LoginPage';
import { MailLayout } from './components/MailLayout';
import { MailView } from './components/MailView';
import { ComposeModal } from './components/ComposeModal';
import { LangProvider } from './components/LangContext';
import { useAuthStore } from './store/useAuthStore';
import { useMailStore } from './store/useMailStore';
import './index.css';

function Inbox() {
  const { setFolder } = useMailStore();
  useEffect(() => { setFolder('INBOX'); }, []);
  return <MailLayout><MailView /></MailLayout>;
}
function Sent() {
  const { setFolder } = useMailStore();
  useEffect(() => { setFolder('SENT'); }, []);
  return <MailLayout><MailView /></MailLayout>;
}
function Drafts() {
  const { setFolder } = useMailStore();
  useEffect(() => { setFolder('DRAFT'); }, []);
  return <MailLayout><MailView /></MailLayout>;
}
function Trash() {
  const { setFolder } = useMailStore();
  useEffect(() => { setFolder('TRASH'); }, []);
  return <MailLayout><MailView /></MailLayout>;
}
function Settings() {
  return (
    <div className="settings-page">
      <h2>Settings</h2>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontStyle: 'italic', fontFamily: 'Caveat, cursive', fontSize: '18px', marginTop: '12px' }}>
        Coming soon...
      </p>
    </div>
  );
}

function ProtectedLayout() {
  return (
    <div className="app-layout">
      <AppSidebar />
      <div className="app-main">
        <AppHeader />
        <div className="app-content">
          <Routes>
            <Route index element={<Inbox />} />
            <Route path="/sent" element={<Sent />} />
            <Route path="/drafts" element={<Drafts />} />
            <Route path="/trash" element={<Trash />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
      <ComposeModal />
    </div>
  );
}

export default function App() {
  const { token, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: 'rgba(180, 140, 255, 0.85)',
          colorBgContainer: 'rgba(255, 255, 255, 0.08)',
          colorBgElevated: 'rgba(255, 255, 255, 0.12)',
          colorText: 'rgba(255, 255, 255, 0.88)',
          colorTextSecondary: 'rgba(255, 255, 255, 0.55)',
          colorBorder: 'rgba(255, 255, 255, 0.15)',
          borderRadius: 10,
          fontFamily: '"Noto Sans SC", -apple-system, sans-serif',
        },
      }}
    >
      <LangProvider>
        <Routes>
          <Route path="/login" element={token ? <Navigate to="/" replace /> : <LoginPage />} />
          <Route path="/*" element={token ? <ProtectedLayout /> : <Navigate to="/login" replace />} />
        </Routes>
      </LangProvider>
    </ConfigProvider>
  );
}
