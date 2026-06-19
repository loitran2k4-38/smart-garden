import { useAuth } from '../contexts/AuthContext';

export default function SettingsPage({ onOpenChangePassword }) {
  const { currentUser, logout } = useAuth();

  const roleLabel =
    currentUser?.role === 'admin'
      ? 'Quản trị viên'
      : currentUser?.role === 'user'
      ? 'Người dùng'
      : 'Xem dữ liệu';

  return (
    <div>
      <h3 className="view-title">Cài Đặt Người Dùng</h3>
      <div className="settings-section">
        <div className="user-info-card">
          <div className="user-avatar">
            <i className="fa-solid fa-user-circle" />
          </div>
          <div className="user-details">
            <div className="user-name-display">{currentUser?.username}</div>
            <div className="user-role-display">{roleLabel}</div>
          </div>
        </div>

        <div className="settings-actions">
          <button className="settings-btn btn-change-password" onClick={onOpenChangePassword}>
            <div className="settings-btn-icon">
              <i className="fa-solid fa-key" />
            </div>
            <div className="settings-btn-content">
              <div className="settings-btn-title">Đổi Mật Khẩu</div>
              <div className="settings-btn-desc">Thay đổi mật khẩu đăng nhập</div>
            </div>
            <i className="fa-solid fa-chevron-right" />
          </button>

          <button className="settings-btn btn-logout-settings" onClick={logout}>
            <div className="settings-btn-icon">
              <i className="fa-solid fa-right-from-bracket" />
            </div>
            <div className="settings-btn-content">
              <div className="settings-btn-title">Đăng Xuất</div>
              <div className="settings-btn-desc">Thoát khỏi tài khoản</div>
            </div>
            <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      </div>
    </div>
  );
}
