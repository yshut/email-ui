import { ArrowLeft, Trash2, Mail, Star } from 'lucide-react';
import { Button, Spin } from 'antd';
import { useMailStore } from '../store/useMailStore';

export function MailView() {
  const { selectedMessage, isLoading, remove } = useMailStore();

  if (isLoading) {
    return (
      <div className="letter-read-empty">
        <Spin size="large" />
      </div>
    );
  }

  if (!selectedMessage) {
    return (
      <div className="letter-read-empty">
        <Mail size={52} className="empty-mail-icon" />
        <p className="empty-hint handwriting">从左侧选一封信来阅读...</p>
      </div>
    );
  }

  const time = new Date(selectedMessage.created_at);
  const dateStr = time.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const fromName = selectedMessage.from_address.split('@')[0];
  const isUnread = !selectedMessage.is_read;

  return (
    <div className="letter-read">
      {/* Back & actions bar */}
      <div className="letter-read-topbar">
        <Button
          type="text"
          icon={<ArrowLeft size={16} />}
          onClick={() => useMailStore.getState().selectMessage(0)}
          className="letter-back-btn"
        />
        <div className="letter-read-actions">
          <Button
            type="text"
            danger
            icon={<Trash2 size={16} />}
            onClick={() => remove(selectedMessage.id)}
            className="letter-delete-btn"
          />
        </div>
      </div>

      {/* The letter itself */}
      <div className="received-letter">
        {/* Decorative edge */}
        <div className="letter-edge-top" />

        {/* Wax seal */}
        <div className="wax-seal">
          <div className="seal-inner">
            <Star size={18} fill="rgba(255,255,255,0.9)" stroke="none" />
          </div>
        </div>

        {/* Header */}
        <div className="received-header">
          <div className="received-from-block">
            <div className="from-avatar handwriting">{fromName.charAt(0).toUpperCase()}</div>
            <div className="from-details">
              <div className="from-name handwriting">{selectedMessage.from_address}</div>
              <div className="from-meta">
                <span>→ {selectedMessage.to_address}</span>
              </div>
            </div>
          </div>
          <div className="received-date handwriting">
            <div className="date-main">{dateStr}</div>
            <div className="date-sub">{timeStr}</div>
          </div>
        </div>

        {/* Subject */}
        <div className="received-subject handwriting">
          {selectedMessage.subject || '（无主题）'}
        </div>

        {/* Divider */}
        <div className="letter-divider" />

        {/* Body */}
        <div className="received-body-wrapper">
          <div className="letter-body-greeting handwriting">
            Dear {selectedMessage.to_address.split('@')[0]},
          </div>
          <pre className="received-body handwriting">{selectedMessage.body_text}</pre>
        </div>

        {/* Footer */}
        <div className="received-footer handwriting">
          <div className="footer-end-mark">
            <div className="end-ornament">
              <svg width="60" height="20" viewBox="0 0 60 20">
                <line x1="0" y1="10" x2="20" y2="10" stroke="currentColor" strokeWidth="1"/>
                <circle cx="30" cy="10" r="4" fill="none" stroke="currentColor" strokeWidth="1"/>
                <line x1="40" y1="10" x2="60" y2="10" stroke="currentColor" strokeWidth="1"/>
              </svg>
            </div>
            <div className="footer-sign-off handwriting">Sincerely,<br />{fromName}</div>
          </div>
        </div>

        {/* Decorative edge bottom */}
        <div className="letter-edge-bottom" />
      </div>
    </div>
  );
}
