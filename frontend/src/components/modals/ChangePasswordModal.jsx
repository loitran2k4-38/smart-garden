import { useState } from 'react';
import { authApi } from '../../api/client';

export default function ChangePasswordModal({ onClose }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = async () => {
    setError('');
    setSuccess('');

    if (!oldPassword || !newPassword || !confirmPassword) {
      setError('Vui lòng điền đầy đủ thông tin!');
      return;
    }
    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự!');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới không khớp!');
      return;
    }

    try {
      const res = await authApi.changePassword(oldPassword, newPassword);
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Đổi mật khẩu thất bại');
      setSuccess('Đổi mật khẩu thành công!');
      setTimeout(onClose, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className="modal"
      style={{ display: 'flex' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-content" style={{ maxWidth: 400 }}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2 style={{ marginBottom: 20 }}>
          <i className="fa-solid fa-key" /> Đổi Mật Khẩu
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <div className="input-group">
            <i className="fa-solid fa-lock" />
            <input
              type="password"
              placeholder="Mật khẩu cũ"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              style={{ flex: 1, padding: 10 }}
            />
          </div>
          <div className="input-group">
            <i className="fa-solid fa-lock" />
            <input
              type="password"
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ flex: 1, padding: 10 }}
            />
          </div>
          <div className="input-group">
            <i className="fa-solid fa-lock" />
            <input
              type="password"
              placeholder="Xác nhận mật khẩu mới"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{ flex: 1, padding: 10 }}
            />
          </div>
          {error && <div style={{ color: '#f44336', fontSize: 13 }}>{error}</div>}
          {success && <div style={{ color: '#4caf50', fontSize: 13 }}>{success}</div>}
        </div>

        <button className="modal-save-btn" onClick={handleChange} style={{ marginTop: 15 }}>
          <i className="fa-solid fa-check" /> Đổi Mật Khẩu
        </button>
      </div>
    </div>
  );
}
