import { useLocation } from 'react-router-dom';
import { Plus, RefreshCw, Globe } from 'lucide-react';
import { Button } from 'antd';
import { useMailStore } from '../store/useMailStore';
import { FOLDER_NAMES_ZH, FOLDER_NAMES_EN, useLang } from './LangContext';

export function AppHeader() {
  const location = useLocation();
  const { fetchMessages, isLoading } = useMailStore();
  const { lang, toggleLang } = useLang();
  const titles = lang === 'zh' ? FOLDER_NAMES_ZH : FOLDER_NAMES_EN;
  const title = titles[location.pathname] || (lang === 'zh' ? '邮箱' : 'Mail');

  return (
    <header className="app-header">
      <div className="header-title">
        <h1>{title}</h1>
      </div>
      <div className="header-actions">
        <Button
          type="text"
          icon={<Globe size={16} />}
          onClick={toggleLang}
          className="lang-btn"
          title={lang === 'zh' ? 'Switch to English' : '切换到中文'}
        >
          {lang === 'zh' ? 'EN' : '中文'}
        </Button>
        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => window.dispatchEvent(new CustomEvent('open-compose'))}
        >
          {lang === 'zh' ? '写信' : 'Compose'}
        </Button>
        <Button
          icon={<RefreshCw size={15} className={isLoading ? 'spin' : ''} />}
          onClick={() => fetchMessages()}
          disabled={isLoading}
        />
      </div>
    </header>
  );
}
