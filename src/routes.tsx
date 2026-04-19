import { Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { LoginPage } from './components/LoginPage';
import { MailLayout } from './components/MailLayout';
import { MailView } from './components/MailView';
import { ComposeModal } from './components/ComposeModal';
import { useAuthStore } from './store/useAuthStore';
import { useMailStore } from './store/useMailStore';
import { useEffect } from 'react';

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
  return <div className="settings-page"><h2>设置</h2></div>;
}

export const routes = [
  { path: '/login', component: LoginPage, public: true },
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Inbox /> },
      { path: '/sent', element: <Sent /> },
      { path: '/drafts', element: <Drafts /> },
      { path: '/trash', element: <Trash /> },
      { path: '/settings', element: <Settings /> },
    ],
  },
];

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuthStore();
  if (!token || !user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export { ComposeModal };
