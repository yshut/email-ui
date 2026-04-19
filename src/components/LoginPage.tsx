import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

interface LoginForm {
  email: string;
  password: string;
}

interface RegisterForm {
  username: string;
  domain: string;
  password: string;
}

export function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [domain, setDomain] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('请输入邮箱'); return; }
    if (!password.trim()) { setError('请输入密码'); return; }
    setError('');
    setLoading(true);
    const ok = await login(email.trim(), password);
    setLoading(false);
    if (ok) {
      navigate('/');
    } else {
      setError('邮箱或密码错误');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) { setError('请输入用户名'); return; }
    if (!domain.trim()) { setError('请输入域名'); return; }
    if (!password.trim()) { setError('请输入密码'); return; }
    if (password.length < 6) { setError('密码至少6位'); return; }
    setError('');
    setLoading(true);
    const ok = await register(username.trim(), domain.trim(), password, username.trim());
    setLoading(false);
    if (ok) {
      navigate('/');
    } else {
      setError('注册失败，请重试');
    }
  };

  return (
    <div className="pure-login-page">
      <div className="pure-login-card">
        <h2>WELCOME</h2>

        {error && (
          <div className="pure-error">
            <span>{error}</span>
            <button className="pure-error-close" onClick={() => setError('')}>×</button>
          </div>
        )}

        {!isRegister ? (
          <form onSubmit={handleLogin}>
            <div className="pure-input-group">
              <input
                type="text"
                placeholder="Username or Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="pure-input-group">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="pure-options">
              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <a href="#">Forgot Password?</a>
            </div>
            <button type="submit" className="pure-login-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="pure-input-group">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="pure-input-group">
              <input
                type="text"
                placeholder="Domain (e.g. localhost)"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                required
              />
            </div>
            <div className="pure-input-group">
              <input
                type="password"
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <button type="submit" className="pure-login-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <div className="pure-toggle">
          {!isRegister ? (
            <>
              No account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(true); setError(''); }}>
                Create one
              </a>
            </>
          ) : (
            <>
              Have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(false); setError(''); }}>
                Sign in
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
