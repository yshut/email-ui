import { createContext, useContext, useState } from 'react';

type Lang = 'zh' | 'en';

const LangContext = createContext<{ lang: Lang; toggleLang: () => void }>({
  lang: 'zh',
  toggleLang: () => {},
});

export function useLang() {
  return useContext(LangContext);
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('zh');
  return (
    <LangContext.Provider value={{ lang, toggleLang: () => setLang(l => l === 'zh' ? 'en' : 'zh') }}>
      {children}
    </LangContext.Provider>
  );
}

export const FOLDER_NAMES_ZH: Record<string, string> = {
  '/': '收件箱',
  '/sent': '已发送',
  '/drafts': '草稿箱',
  '/trash': '回收站',
  '/settings': '设置',
};

export const FOLDER_NAMES_EN: Record<string, string> = {
  '/': 'Inbox',
  '/sent': 'Sent',
  '/drafts': 'Drafts',
  '/trash': 'Trash',
  '/settings': 'Settings',
};
