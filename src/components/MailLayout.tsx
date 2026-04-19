import { useEffect } from 'react';
import { useMailStore } from '../store/useMailStore';
import { useAuthStore } from '../store/useAuthStore';

export function MailLayout({ children }: { children: React.ReactNode }) {
  const { fetchMessages, messages, isLoading, total, page, currentFolder, setFolder } = useMailStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchMessages(1);
  }, [currentFolder]);

  return (
    <div className="mail-layout">
      <div className="mail-list-panel">
        <div className="mail-list-header">
          <span className="mail-count">{total} 封邮件</span>
        </div>
        <div className="mail-list">
          {isLoading && messages.length === 0 ? (
            <div className="mail-list-loading">加载中...</div>
          ) : messages.length === 0 ? (
            <div className="mail-list-empty">暂无邮件</div>
          ) : (
            messages.map((msg) => <MailListItem key={msg.id} message={msg} />)
          )}
        </div>
      </div>
      <div className="mail-detail-panel">
        {children}
      </div>
    </div>
  );
}

function MailListItem({ message }: { message: { id: number; from_address: string; to_address: string; subject: string; body_text: string; is_read: number; created_at: number } }) {
  const { selectMessage, selectedMessage } = useMailStore();
  const isSelected = selectedMessage?.id === message.id;
  const time = new Date(message.created_at).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const preview = message.body_text.slice(0, 60);

  return (
    <div
      className={`mail-item ${isSelected ? 'mail-item--selected' : ''} ${!message.is_read ? 'mail-item--unread' : ''}`}
      onClick={() => selectMessage(message.id)}
    >
      <div className="mail-item-from">
        {!message.is_read && <span className="unread-dot" />}
        <span className="from-text">{message.from_address}</span>
      </div>
      <div className="mail-item-subject">{message.subject || '(无主题)'}</div>
      <div className="mail-item-preview">{preview}</div>
      <div className="mail-item-time">{time}</div>
    </div>
  );
}
