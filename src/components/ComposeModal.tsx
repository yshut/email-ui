import { useState, useEffect } from 'react';
import { Modal, Button, AutoComplete, message } from 'antd';
import { Send } from 'lucide-react';
import { useMailStore } from '../store/useMailStore';
import { searchUsers } from '../api/client';
import type { User } from '../types';

export function ComposeModal() {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [options, setOptions] = useState<{ value: string; label: string }[]>([]);
  const { send, fetchMessages, currentFolder } = useMailStore();

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-compose', handler);
    return () => window.removeEventListener('open-compose', handler);
  }, []);

  const handleSearch = async (query: string) => {
    if (query.length < 2) { setOptions([]); return; }
    try {
      const result = await searchUsers(query);
      if (result.success) {
        setOptions(result.users.map((u: User) => ({
          value: u.email,
          label: `${u.email}`,
        })));
      }
    } catch { setOptions([]); }
  };

  const handleSend = async () => {
    if (!to.trim()) { message.error('请输入收件人'); return; }
    if (!body.trim()) { message.error('请输入信件内容'); return; }
    setSending(true);
    const ok = await send(to.trim(), subject.trim(), body.trim());
    setSending(false);
    if (ok) {
      message.success({ content: '信件已寄出 ✈', key: 'send' });
      setOpen(false);
      setTo('');
      setSubject('');
      setBody('');
      if (currentFolder === 'SENT') fetchMessages(1);
    } else {
      message.error({ content: '寄送失败', key: 'send' });
    }
  };

  const handleClose = () => {
    setOpen(false);
    setTo('');
    setSubject('');
    setBody('');
  };

  return (
    <>
      <Modal
        open={open}
        onCancel={handleClose}
        footer={null}
        width={0}
        centered
        closable={false}
        styles={{ body: { padding: 0 }, mask: { backdropFilter: 'blur(4px)' } }}
        className="letter-modal-root"
      >
        <div className="letter-card">
          {/* Decorative top edge */}
          <div className="letter-edge-top" />

          {/* Header: stamp + title */}
          <div className="letter-header">
            <div className="letter-stamp">
              <div className="stamp-inner">
                <span>MOON</span>
                <span>MAIL</span>
                <span>✦</span>
              </div>
            </div>
            <div className="letter-title-group">
              <h2 className="letter-title">写一封信</h2>
              <p className="letter-subtitle">Compose Your Letter</p>
            </div>
          </div>

          {/* To / Subject fields in handwriting style */}
          <div className="letter-fields">
            <div className="letter-field-row">
              <span className="field-label handwriting">To ·</span>
              <AutoComplete
                value={to}
                options={options}
                onSearch={handleSearch}
                onSelect={(val) => setTo(val)}
                onChange={(val) => setTo(val)}
                placeholder="收件人地址"
                className="letter-to-input"
                placement="topLeft"
                dropdownMatchSelectWidth={240}
              />
            </div>
            <div className="letter-field-row">
              <span className="field-label handwriting">Re ·</span>
              <input
                className="letter-subject-input handwriting"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="主题（可选）"
              />
            </div>
          </div>

          {/* Main letter body */}
          <div className="letter-body-wrapper">
            <div className="letter-greeting handwriting">Dear {to ? to.split('@')[0] : 'Friend'},</div>
            <textarea
              className="letter-body handwriting"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="在此书写你的信..."
            />
          </div>

          {/* Footer */}
          <div className="letter-footer">
            <div className="letter-footer-line handwriting">
              <span className="footer-sincerely">Sincerely,</span>
              <div className="footer-signature-wrapper">
                <span className="footer-dash">~</span>
              </div>
            </div>

            {/* Decorative ink splatter */}
            <div className="ink-splatter">
              <div className="ink-drop ink-drop-1" />
              <div className="ink-drop ink-drop-2" />
            </div>
          </div>

          {/* Action buttons */}
          <div className="letter-actions">
            <Button
              onClick={handleClose}
              className="letter-btn-cancel"
            >
              取消
            </Button>
            <button
              className="letter-send-btn"
              onClick={handleSend}
              disabled={sending}
            >
              {sending ? (
                <span className="send-loading">寄送中...</span>
              ) : (
                <>
                  <span>寄出</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2L11 13"/>
                    <path d="M22 2L15 22L11 13L2 9L22 2Z"/>
                  </svg>
                </>
              )}
            </button>
          </div>

          {/* Decorative bottom edge */}
          <div className="letter-edge-bottom" />
        </div>
      </Modal>
    </>
  );
}
