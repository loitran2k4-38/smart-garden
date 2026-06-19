import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';

const NAV_ITEMS = [
  { view: 'dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
  { view: 'devices', icon: 'fa-microchip', label: 'Thiết Bị' },
  { view: 'schedule', icon: 'fa-clock', label: 'Lịch Tưới' },
  { view: 'chart', icon: 'fa-chart-line', label: 'Biểu Đồ' },
  { view: 'stats', icon: 'fa-chart-pie', label: 'Thống Kê' },
  { view: 'history', icon: 'fa-clock-rotate-left', label: 'Lịch Sử' },
];

export default function Sidebar({ currentView, onViewChange, onOpenChangePassword }) {
  const { currentUser, logout } = useAuth();
  const { connected } = useSocket();

  const roleLabel =
    currentUser?.role === 'admin'
      ? 'Quản trị viên'
      : currentUser?.role === 'user'
      ? 'Người dùng'
      : 'Xem dữ liệu';

  return (
    <div className="sidebar">
      <div className="logo">
        <h2>VƯỜN THÔNG MINH</h2>
        <div className="user-info">
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{currentUser?.username}</div>
            <div style={{ fontSize: 11, color: '#999' }}>{roleLabel}</div>
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              className="btn-logout"
              style={{ width: 'auto', padding: '6px 10px', marginTop: 0 }}
              onClick={onOpenChangePassword}
              title="Đổi mật khẩu"
            >
              <i className="fa-solid fa-key" />
            </button>
            <button
              className="btn-logout"
              style={{ width: 'auto', padding: '6px 10px', marginTop: 0 }}
              onClick={logout}
              title="Đăng xuất"
            >
              <i className="fa-solid fa-right-from-bracket" />
            </button>
          </div>
        </div>
      </div>

      <nav className="menu">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            className={`menu-item${currentView === item.view ? ' active' : ''}`}
            onClick={() => onViewChange(item.view)}
          >
            <i className={`fa-solid ${item.icon}`} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="footer-status">
        <div className="status-row">
          <i className="fa-solid fa-server" />
          <span
            id="connection-status"
            style={{ color: connected ? '#4caf50' : '#f44336' }}
          >
            {connected ? 'Đã kết nối Server!' : 'Mất kết nối Server!'}
          </span>
        </div>
        <button className="btn-logout" onClick={logout}>
          <i className="fa-solid fa-right-from-bracket" /> Đăng xuất
        </button>
      </div>
    </div>
  );
}
