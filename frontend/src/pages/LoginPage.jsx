import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { login, register } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !password) {
      setError('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register(username, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="login-screen">
      <div className="login-container">
        <div className="login-header">
          <i className="fa-solid fa-seedling" />
          <h2>VƯỜN THÔNG MINH</h2>
          <p>Hệ thống tưới cây tự động IoT</p>
        </div>
        <div className="login-form">
          <div className="input-group">
            <i className="fa-solid fa-user" />
            <input
              type="text"
              placeholder="Tên đăng nhập hoặc email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="input-group">
            <i className="fa-solid fa-lock" />
            <input
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <button className="btn-login" onClick={handleLogin} disabled={loading}>
            <i className="fa-solid fa-right-to-bracket" />
            {loading ? ' Đang xử lý...' : ' Đăng Nhập'}
          </button>
          <div className="login-divider">hoặc</div>
          <button className="btn-register" onClick={handleRegister} disabled={loading}>
            <i className="fa-solid fa-user-plus" /> Đăng Ký Tài Khoản
          </button>
          {error && <div className="login-error show">{error}</div>}
        </div>
      </div>
    </div>
  );
}
